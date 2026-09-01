using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Home snapshot aggregation — combines snapshot counts, featured offers,
/// recent changes, popular models, local spotlight, and latest news.
/// </summary>
public class HomeSnapshotService
{
    private readonly ApplicationDbContext _db;
    private readonly NewsService _newsService;

    public HomeSnapshotService(ApplicationDbContext db, NewsService newsService)
    {
        _db = db;
        _newsService = newsService;
    }

    /// <summary>Aggregates homepage data: live snapshot counts, featured free offers,
    /// recent changes, popular models, and a single local-AI spotlight model.</summary>
    public async Task<HomeDto> GetHomeDataAsync()
    {
        var now = DateTime.UtcNow;
        var today = now.Date;
        var weekAgo = now.AddDays(-7);

        var snapshot = new SnapshotDto
        {
            FreeModelsCount = await _db.FreeOffers
                .Select(f => f.ProviderModel.ModelId)
                .Distinct()
                .CountAsync(),
            ProvidersCount = await _db.Providers.CountAsync(),
            FreeOffersCount = await _db.FreeOffers.CountAsync(),
            UpdatedTodayCount = await _db.Models.CountAsync(m => m.LastVerifiedUtc >= today),
            PricingChangesThisWeekCount = await _db.ChangeEvents
                .CountAsync(c => c.OccurredAtUtc >= weekAgo
                    && (c.ChangeType == ChangeType.PriceIncreased
                        || c.ChangeType == ChangeType.PriceDecreased))
        };

        var featured = await _db.FreeOffers
            .AsNoTracking()
            .Include(fo => fo.ProviderModel).ThenInclude(pm => pm.Provider)
            .Include(fo => fo.ProviderModel).ThenInclude(pm => pm.Model)
            .OrderByDescending(fo => fo.RequestsPerDay)
            .ThenByDescending(fo => fo.ContextWindow)
            .ThenBy(fo => fo.ProviderModel.Model.Name)
            .Take(6)
            .Select(fo => new FreeOfferSummaryDto
            {
                Id = fo.Id,
                ProviderName = fo.ProviderModel.Provider != null ? fo.ProviderModel.Provider.Name : "",
                ModelName = fo.ProviderModel.Model != null ? fo.ProviderModel.Model.Name : "",
                AccessType = fo.AccessType.ToString(),
                RequestsPerDay = fo.RequestsPerDay,
                RequestsPerMinute = fo.RequestsPerMinute,
                InputTokensPerMonth = fo.InputTokensPerMonth,
                OutputTokensPerMonth = fo.OutputTokensPerMonth,
                ContextWindow = fo.ContextWindow,
                ToolCalling = fo.Capabilities.HasFlag(CapabilityFlags.ToolCalling),
                Vision = fo.Capabilities.HasFlag(CapabilityFlags.Vision),
                Api = fo.AccessType == AccessType.CompletelyFree
                    || fo.AccessType == AccessType.FreeTier
                    || fo.AccessType == AccessType.FreeWithDailyQuota
                    || fo.AccessType == AccessType.FreeWithMonthlyQuota,
                Provenance = new ProvenanceDto { LastVerifiedUtc = fo.LastVerifiedUtc }
            })
            .ToListAsync();

        var recentChanges = await _db.ChangeEvents
            .AsNoTracking()
            .OrderByDescending(c => c.OccurredAtUtc)
            .Take(6)
            .Select(c => new ChangeEventDto
            {
                Id = c.Id,
                ChangeType = c.ChangeType.ToString(),
                ModelName = c.Model != null ? c.Model.Name : null,
                ProviderName = c.Provider != null ? c.Provider.Name : null,
                OccurredAtUtc = c.OccurredAtUtc,
                OldValue = c.OldValue,
                NewValue = c.NewValue,
                Confidence = c.Confidence.ToString(),
                ManuallyVerified = c.ManuallyVerified,
                SourceUrl = c.Source != null ? c.Source.Url : null,
            })
            .ToListAsync();

        var popularModels = await _db.Models
            .AsNoTracking()
            .OrderByDescending(m => m.ParameterCountB)
            .ThenByDescending(m => m.ContextWindow)
            .Take(6)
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
                    LastVerifiedUtc = m.LastVerifiedUtc
                }
            })
            .ToListAsync();

        var spotlight = await _db.Models
            .AsNoTracking()
            .Where(m => m.ParameterCountB.HasValue
                && m.ParameterCountB >= 7
                && m.ParameterCountB <= 13
                && m.ContextWindow.HasValue
                && m.ContextWindow >= 4096
                && m.ContextWindow <= 32768)
            .OrderBy(m => Math.Abs((double)(m.ParameterCountB!.Value - 10)))
            .ThenByDescending(m => m.ContextWindow)
            .FirstOrDefaultAsync();

        if (spotlight == null)
        {
            spotlight = await _db.Models
                .AsNoTracking()
                .OrderBy(m => Math.Abs((double)(m.ParameterCountB ?? 10 - 10)))
                .ThenByDescending(m => m.ContextWindow)
                .FirstOrDefaultAsync();
        }

        var spotlightDto = spotlight == null ? null : new ModelSummaryDto
        {
            Id = spotlight.Id,
            Slug = spotlight.Slug,
            Name = spotlight.Name,
            Developer = spotlight.Developer,
            ParameterCountB = spotlight.ParameterCountB,
            ContextWindow = spotlight.ContextWindow,
            Modalities = spotlight.Modalities.ToString(),
            Provenance = new ProvenanceDto
            {
                LastVerifiedUtc = spotlight.LastVerifiedUtc
            }
        };

        return new HomeDto
        {
            Snapshot = snapshot,
            FeaturedFreeOffers = featured,
            RecentChanges = recentChanges,
            PopularModels = popularModels,
            LocalSpotlight = spotlightDto,
            LatestNews = await _newsService.LatestAsync(3)
        };
    }
}