using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Provider queries + projections (IDEA §11). Single source of truth is the
/// ApplicationDbContext; this service owns the read projections into DTOs.
/// </summary>
public class ProviderService
{
    private readonly ApplicationDbContext _db;

    public ProviderService(ApplicationDbContext db) => _db = db;

    public async Task<PagedResult<ProviderSummaryDto>> ListAsync(string? q, int page, int pageSize)
    {
        var query = _db.Providers.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
            query = query.Where(p => p.Name.Contains(q) || p.Slug.Contains(q));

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
                ReliabilityScore = p.ReliabilityScore,
                Provenance = new ProvenanceDto
                {
                    Confidence = p.Confidence.ToString(),
                    LastVerifiedUtc = p.LastVerifiedUtc,
                    FreshnessCategory = Freshness.For(p.LastVerifiedUtc)
                }
            })
            .ToListAsync();

        return new PagedResult<ProviderSummaryDto>(items, total, page, pageSize);
    }

    public async Task<ProviderDetailDto?> GetBySlugAsync(string slug)
    {
        var p = await _db.Providers.AsNoTracking()
            .Include(x => x.ProviderModels).ThenInclude(pm => pm.Model)
            .FirstOrDefaultAsync(x => x.Slug == slug);
        if (p is null) return null;

        return new ProviderDetailDto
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
                .ToList()
        };
    }
}
