using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

public class SearchService
{
    private readonly ApplicationDbContext _db;
    public SearchService(ApplicationDbContext db) => _db = db;

    /// <summary>Global search across Models with faceted filters (§33, §7.2).</summary>
    public async Task<PagedResult<SearchResultDto>> SearchAsync(SearchFilter f)
    {
        var query = _db.Models.AsNoTracking().AsQueryable();

        if (!string.IsNullOrEmpty(f.Query))
        {
            var q = f.Query.ToLower();
            query = query.Where(m =>
                EF.Functions.Like(m.Name.ToLower(), $"%{q}%") ||
                EF.Functions.Like((m.Developer ?? "").ToLower(), $"%{q}%") ||
                EF.Functions.Like((m.Family ?? "").ToLower(), $"%{q}%"));
        }

        if (f.MinContext.HasValue)
            query = query.Where(m => m.ContextWindow >= f.MinContext);

        if (f.HasApi)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo =>
                    fo.AccessType == AccessType.CompletelyFree ||
                    fo.AccessType == AccessType.FreeTier ||
                    fo.AccessType == AccessType.FreeWithDailyQuota ||
                    fo.AccessType == AccessType.FreeWithMonthlyQuota)));
        }

        if (f.HasToolCalling)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.Capabilities.HasFlag(CapabilityFlags.ToolCalling))));
        }

        if (f.HasVision)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.Capabilities.HasFlag(CapabilityFlags.Vision))));
        }

        if (f.MinFreeRequestsPerDay.HasValue)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.RequestsPerDay >= f.MinFreeRequestsPerDay)));
        }

        var total = await query.CountAsync();

        var items = await query
            .OrderByDescending(m => m.LastVerifiedUtc)
            .ThenBy(m => m.Name)
            .Skip((f.Page - 1) * f.PageSize)
            .Take(f.PageSize)
            .Select(m => new SearchResultDto
            {
                ModelId = m.Id,
                ModelSlug = m.Slug,
                ModelName = m.Name,
                ModelDeveloper = m.Developer,
                ModelModalities = m.Modalities.ToString(),
                ModelContextWindow = m.ContextWindow,
                ModelParametersB = m.ParameterCountB,
                LastVerifiedUtc = m.LastVerifiedUtc
            })
            .ToListAsync();

        return new PagedResult<SearchResultDto>(items, total, f.Page, f.PageSize);
    }
}

public class SearchFilter
{
    public string? Query { get; set; }
    public string? Provider { get; set; }
    public long? MinContext { get; set; }
    public bool HasApi { get; set; }
    public bool HasToolCalling { get; set; }
    public bool HasVision { get; set; }
    public int? MinFreeRequestsPerDay { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}

public class SearchResultDto
{
    public Guid ModelId { get; set; }
    public string ModelSlug { get; set; } = "";
    public string ModelName { get; set; } = "";
    public string? ModelDeveloper { get; set; }
    public string? ModelModalities { get; set; }
    public long? ModelContextWindow { get; set; }
    public double? ModelParametersB { get; set; }
    public DateTime? LastVerifiedUtc { get; set; }
}