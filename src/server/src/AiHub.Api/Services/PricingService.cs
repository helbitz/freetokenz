using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Pricing comparison + workload cost calculator (IDEA §12).
/// </summary>
public class PricingService
{
    private readonly ApplicationDbContext _db;

    public PricingService(ApplicationDbContext db) => _db = db;

    public async Task<PagedResult<PricingComparisonDto>> CompareAsync(string? provider, string? model, long? minContext, int page, int pageSize)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = _db.PricingPlans.AsNoTracking()
            .Include(p => p.ProviderModel).ThenInclude(pm => pm.Provider)
            .Include(p => p.ProviderModel).ThenInclude(pm => pm.Model)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(provider))
            query = query.Where(p => p.ProviderModel.Provider != null && p.ProviderModel.Provider.Slug == provider);
        if (!string.IsNullOrWhiteSpace(model))
            query = query.Where(p => p.ProviderModel.Model != null && p.ProviderModel.Model.Slug == model);
        if (minContext.HasValue)
            query = query.Where(p => p.ProviderModel.Model != null && p.ProviderModel.Model.ContextWindow >= minContext);

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(p => p.InputCostPerM ?? decimal.MaxValue)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new PricingComparisonDto
            {
                Id = p.Id,
                ModelName = p.ProviderModel.Model != null ? p.ProviderModel.Model.Name : "",
                ProviderName = p.ProviderModel.Provider != null ? p.ProviderModel.Provider.Name : "",
                InputCostPerM = p.InputCostPerM,
                OutputCostPerM = p.OutputCostPerM,
                CachedInputCostPerM = p.CachedInputCostPerM,
                BatchCostPerM = p.BatchCostPerM,
                HasFreeTier = p.HasFreeTier,
                ContextWindow = p.ProviderModel.Model != null ? p.ProviderModel.Model.ContextWindow : null
            })
            .ToListAsync();

        return new PagedResult<PricingComparisonDto>(items, total, page, pageSize);
    }

    /// <summary>
    /// Estimates monthly cost per provider-model given a workload (IDEA §12).
    /// Uses input/output cost-per-1M, applying cached-input pricing to 90% of input
    /// when available (common case), and flags free-tier coverage.
    /// </summary>
    public async Task<IReadOnlyList<WorkloadEstimateDto>> EstimateWorkloadAsync(WorkloadEstimateRequest req)
    {
        var plans = await _db.PricingPlans.AsNoTracking()
            .Include(p => p.ProviderModel).ThenInclude(pm => pm.Provider)
            .Include(p => p.ProviderModel).ThenInclude(pm => pm.Model)
            .Where(p => p.InputCostPerM.HasValue || p.OutputCostPerM.HasValue || p.HasFreeTier)
            .ToListAsync();

        var estimates = plans
            .GroupBy(p => p.ProviderModelId)
            .Select(g =>
            {
                var pm = g.First().ProviderModel;
                var plan = g.OrderBy(p => p.InputCostPerM ?? decimal.MaxValue).First();
                var inputCostPerM = plan.InputCostPerM ?? 0m;
                var outputCostPerM = plan.OutputCostPerM ?? 0m;
                var cachedInputCostPerM = plan.CachedInputCostPerM ?? inputCostPerM;

                // 90% of input traffic assumed cacheable at cached rate.
                var inputCost = (req.MonthlyInputTokens * 0.9m / 1_000_000m) * cachedInputCostPerM
                              + (req.MonthlyInputTokens * 0.1m / 1_000_000m) * inputCostPerM;
                var outputCost = (req.MonthlyOutputTokens / 1_000_000m) * outputCostPerM;

                return new WorkloadEstimateDto
                {
                    ProviderModelId = g.Key,
                    ModelName = pm.Model?.Name ?? "",
                    ProviderName = pm.Provider?.Name ?? "",
                    EstimatedMonthlyCost = Math.Round(inputCost + outputCost, 2),
                    InputCostPerM = inputCostPerM,
                    OutputCostPerM = outputCostPerM,
                    HasFreeTier = plan.HasFreeTier
                };
            })
            .OrderBy(e => e.EstimatedMonthlyCost)
            .ToList();

        return estimates;
    }
}
