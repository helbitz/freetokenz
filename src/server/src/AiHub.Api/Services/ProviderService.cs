using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

public class ProviderService
{
    private readonly ApplicationDbContext _db;
    public ProviderService(ApplicationDbContext db) => _db = db;

    public async Task<PagedResult<ProviderSummaryDto>> ListAsync(string? q, int page, int pageSize)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = _db.Providers.AsNoTracking().AsQueryable();
        if (!string.IsNullOrEmpty(q))
            query = query.Where(p => EF.Functions.Like(p.Name, $"%{q}%"));

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProviderSummaryDto
            {
                Id = p.Id,
                Slug = p.Slug,
                Name = p.Name,
                LogoStorageKey = p.LogoStorageKey,
                ApiCompatible = p.ApiCompatible,
                OpenAiCompatible = p.OpenAiCompatible,
                ReliabilityScore = p.ReliabilityScore
            })
            .ToListAsync();

        return new PagedResult<ProviderSummaryDto>(items, total, page, pageSize);
    }

    public async Task<ProviderDetailDto?> GetBySlugAsync(string slug)
    {
        var p = await _db.Providers.AsNoTracking()
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.Model)
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.FreeOffers)
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.PricingPlans)
            .Include(x => x.ChangeEvents)
            .FirstOrDefaultAsync(x => x.Slug == slug);
        if (p is null) return null;

        var dto = new ProviderDetailDto
        {
            Id = p.Id,
            Slug = p.Slug,
            Name = p.Name,
            Website = p.Website,
            ApiBaseUrl = p.ApiBaseUrl,
            LogoStorageKey = p.LogoStorageKey,
            FreeTierSummary = p.FreeTierSummary,
            ApiCompatible = p.ApiCompatible,
            OpenAiCompatible = p.OpenAiCompatible,
            ReliabilityScore = p.ReliabilityScore,
            LastVerifiedUtc = p.LastVerifiedUtc,
            Confidence = p.Confidence.ToString(),
            Provenance = new ProvenanceDto
            {
                Confidence = p.Confidence.ToString(),
                LastVerifiedUtc = p.LastVerifiedUtc,
                FreshnessCategory = Freshness.For(p.LastVerifiedUtc)
            },
            Models = p.ProviderModels
                .Where(pm => pm.Model != null)
                .Select(pm => new ModelSummaryDto
                {
                    Id = pm.Model!.Id,
                    Slug = pm.Model.Slug,
                    Name = pm.Model.Name,
                    Developer = pm.Model.Developer,
                    ParameterCountB = pm.Model.ParameterCountB,
                    ContextWindow = pm.Model.ContextWindow,
                    Modalities = pm.Model.Modalities.ToString()
                })
                .ToList(),
            FreeOffers = p.ProviderModels
                .Where(pm => pm.Model != null && pm.FreeOffers.Any())
                .SelectMany(pm => pm.FreeOffers, (pm, fo) => new { M = pm.Model, fo })
                .Select(x => new FreeOfferSummaryDto
                {
                    Id = x.fo.Id,
                    ProviderName = p.Name,
                    ModelName = x.M.Name,
                    AccessType = x.fo.AccessType.ToString(),
                    RequestsPerDay = x.fo.RequestsPerDay,
                    RequestsPerMinute = x.fo.RequestsPerMinute,
                    InputTokensPerMonth = x.fo.InputTokensPerMonth,
                    OutputTokensPerMonth = x.fo.OutputTokensPerMonth,
                    ContextWindow = x.fo.ContextWindow,
                    ToolCalling = x.fo.Capabilities.HasFlag(CapabilityFlags.ToolCalling),
                    Vision = x.fo.Capabilities.HasFlag(CapabilityFlags.Vision),
                    Api = x.fo.AccessType == AccessType.CompletelyFree
                        || x.fo.AccessType == AccessType.FreeTier
                        || x.fo.AccessType == AccessType.FreeWithDailyQuota
                        || x.fo.AccessType == AccessType.FreeWithMonthlyQuota,
                    Provenance = new ProvenanceDto { LastVerifiedUtc = x.fo.LastVerifiedUtc }
                })
                .ToList(),
            PricingPlans = p.ProviderModels
                .Where(pm => pm.Model != null && pm.PricingPlans.Any())
                .SelectMany(pm => pm.PricingPlans, (pm, pp) => new { M = pm.Model, pp })
                .Select(x => new PricingComparisonDto
                {
                    Id = x.pp.Id,
                    ModelName = x.M.Name,
                    ProviderName = p.Name,
                    InputCostPerM = x.pp.InputCostPerM,
                    OutputCostPerM = x.pp.OutputCostPerM,
                    CachedInputCostPerM = x.pp.CachedInputCostPerM,
                    BatchCostPerM = x.pp.BatchCostPerM,
                    HasFreeTier = x.pp.HasFreeTier,
                    ContextWindow = x.M.ContextWindow
                })
                .ToList(),
            RecentChanges = p.ChangeEvents
                .OrderByDescending(c => c.OccurredAtUtc)
                .Take(10)
                .Select(c => new ChangeEventDto
                {
                    Id = c.Id,
                    ChangeType = c.ChangeType.ToString(),
                    ModelName = c.Model?.Name,
                    ProviderName = p.Name,
                    OccurredAtUtc = c.OccurredAtUtc,
                    OldValue = c.OldValue,
                    NewValue = c.NewValue,
                    Confidence = c.Confidence.ToString(),
                    ManuallyVerified = c.ManuallyVerified,
                    SourceUrl = c.Source?.Url
                })
                .ToList()
        };

        return dto;
    }
}