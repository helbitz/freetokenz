using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Model queries + projections (IDEA §9, §10). Builds the rich detail view:
/// capabilities, provider offers (free + pricing), quantizations, benchmarks.
/// </summary>
public class ModelService
{
    private readonly ApplicationDbContext _db;

    public ModelService(ApplicationDbContext db) => _db = db;

    public virtual async Task<PagedResult<ModelSummaryDto>> ListAsync(ModelFilter f)
    {
        var query = _db.Models.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(f.Query))
            query = query.Where(m => m.Name.Contains(f.Query) || m.Developer != null && m.Developer.Contains(f.Query));
        if (!string.IsNullOrWhiteSpace(f.Developer))
            query = query.Where(m => m.Developer != null && m.Developer.Contains(f.Developer));
        if (f.MinContextWindow.HasValue)
            query = query.Where(m => m.ContextWindow >= f.MinContextWindow);
        if (f.MinParamsB.HasValue)
            query = query.Where(m => m.ParameterCountB >= f.MinParamsB);
        if (f.IsCoding == true)
            query = query.Where(m => (m.Modalities & Modality.Code) != 0);
        if (f.IsVision == true)
            query = query.Where(m => (m.Modalities & Modality.Image) != 0);

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(m => m.Name)
            .Skip((f.Page - 1) * f.PageSize)
            .Take(f.PageSize)
            .Select(m => new ModelSummaryDto
            {
                Id = m.Id,
                Slug = m.Slug,
                Name = m.Name,
                Developer = m.Developer,
                ParameterCountB = m.ParameterCountB,
                ContextWindow = m.ContextWindow,
                Modalities = m.Modalities.ToString(),
                Provenance = new ProvenanceDto
                {
                    Confidence = m.Confidence.ToString(),
                    LastVerifiedUtc = m.LastVerifiedUtc,
                    FreshnessCategory = Freshness.For(m.LastVerifiedUtc)
                }
            })
            .ToListAsync();

        return new PagedResult<ModelSummaryDto>(items, total, f.Page, f.PageSize);
    }

    public virtual async Task<ModelDetailDto?> GetBySlugAsync(string slug)
    {
        var m = await _db.Models.AsNoTracking()
            .Include(x => x.Capabilities).ThenInclude(c => c.Capability)
            .Include(x => x.Quantizations).ThenInclude(q => q.Quantization)
            .Include(x => x.BenchmarkResults).ThenInclude(b => b.Benchmark)
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.Provider)
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.FreeOffers)
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.PricingPlans)
            .FirstOrDefaultAsync(x => x.Slug == slug);
        if (m is null) return null;

        var dto = new ModelDetailDto
        {
            Id = m.Id,
            Slug = m.Slug,
            Name = m.Name,
            Developer = m.Developer,
            Family = m.Family,
            ReleaseDate = m.ReleaseDate,
            Architecture = m.Architecture.ToString(),
            ParameterCountB = m.ParameterCountB,
            ActiveParametersB = m.ActiveParametersB,
            ContextWindow = m.ContextWindow,
            Modalities = m.Modalities.ToString(),
            License = m.License,
            LastVerifiedUtc = m.LastVerifiedUtc,
            Confidence = m.Confidence.ToString(),
            Provenance = new ProvenanceDto
            {
                Confidence = m.Confidence.ToString(),
                LastVerifiedUtc = m.LastVerifiedUtc,
                FreshnessCategory = Freshness.For(m.LastVerifiedUtc)
            },
            Capabilities = m.Capabilities
                .Where(c => c.Capability != null)
                .Select(c => c.Capability!.Name)
                .ToList(),
            Quantizations = m.Quantizations
                .Where(q => q.Quantization != null)
                .Select(q => new QuantizationInfoDto
                {
                    Name = q.Quantization!.Name,
                    Format = q.Quantization.Format,
                    BitsPerWeight = q.BitsPerWeight,
                    EstimatedVramGb = q.EstimatedVramGb,
                    EstimatedRamGb = q.EstimatedRamGb,
                    Confidence = q.Confidence.ToString()
                })
                .ToList(),
            Benchmarks = m.BenchmarkResults
                .Where(b => b.Benchmark != null)
                .Select(b => new BenchmarkScoreDto
                {
                    BenchmarkName = b.Benchmark!.Name,
                    Score = b.Score,
                    Unit = b.Unit,
                    Confidence = b.Confidence.ToString()
                })
                .ToList()
        };

        // Provider offers (free + pricing) grouped per provider-model
        var offersByProvider = m.ProviderModels
            .Where(pm => pm.Provider != null)
            .GroupBy(pm => pm.Provider!)
            .Select(g => new ProviderOffersDto
            {
                ProviderModelId = g.Key.Id,
                ProviderName = g.Key.Name,
                ProviderSlug = g.Key.Slug,
                ApiCompatible = g.Key.ApiCompatible,
                OpenAiCompatible = g.Key.OpenAiCompatible,
                FreeOffers = g.SelectMany(pm => pm.FreeOffers).Select(ToFreeSummary).ToList(),
                PricingPlans = g.SelectMany(pm => pm.PricingPlans).Select(ToPricingRow).ToList()
            })
            .ToList();
        dto.ProviderOffers = offersByProvider;

        return dto;
    }

    private static FreeOfferSummaryDto ToFreeSummary(FreeOffer o) => new()
    {
        Id = o.Id,
        ProviderName = o.ProviderModel.Provider?.Name ?? "",
        ModelName = o.ProviderModel.Model?.Name ?? "",
        AccessType = o.AccessType.ToString(),
        RequestsPerDay = o.RequestsPerDay,
        RequestsPerMinute = o.RequestsPerMinute,
        InputTokensPerMonth = o.InputTokensPerMonth,
        OutputTokensPerMonth = o.OutputTokensPerMonth,
        ContextWindow = o.ContextWindow,
        ToolCalling = (o.Capabilities & CapabilityFlags.ToolCalling) != 0,
        Vision = (o.Capabilities & CapabilityFlags.Vision) != 0,
        Api = (o.Channels & AccessChannel.Api) != 0,
        Provenance = new ProvenanceDto
        {
            Confidence = o.Confidence.ToString(),
            LastVerifiedUtc = o.LastVerifiedUtc,
            FreshnessCategory = Freshness.For(o.LastVerifiedUtc)
        }
    };

    private static PricingComparisonDto ToPricingRow(PricingPlan p) => new()
    {
        Id = p.Id,
        ModelName = p.ProviderModel.Model?.Name ?? "",
        ProviderName = p.ProviderModel.Provider?.Name ?? "",
        InputCostPerM = p.InputCostPerM,
        OutputCostPerM = p.OutputCostPerM,
        CachedInputCostPerM = p.CachedInputCostPerM,
        BatchCostPerM = p.BatchCostPerM,
        HasFreeTier = p.HasFreeTier,
        ContextWindow = p.ProviderModel.Model?.ContextWindow
    };
}
