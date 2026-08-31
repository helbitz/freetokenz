using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Free-tier change tracking (IDEA §13, §62). Public "AI Free Tier Changes" feed
/// plus the data behind alert/notification subscriptions.
/// </summary>
public class ChangeEventService
{
    private readonly ApplicationDbContext _db;

    public ChangeEventService(ApplicationDbContext db) => _db = db;

    public async Task<PagedResult<ChangeEventDto>> ListAsync(ChangeEventFilter f)
    {
        var query = _db.ChangeEvents.AsNoTracking()
            .Include(c => c.Model)
            .Include(c => c.Provider)
            .Include(c => c.Source)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(f.Provider))
            query = query.Where(c => c.Provider != null && c.Provider.Slug == f.Provider);
        if (!string.IsNullOrWhiteSpace(f.Model))
            query = query.Where(c => c.Model != null && c.Model.Slug == f.Model);

        if (!string.IsNullOrWhiteSpace(f.Window))
        {
            var since = f.Window.ToLower() switch
            {
                "24h" => DateTime.UtcNow.AddHours(-24),
                "7d" => DateTime.UtcNow.AddDays(-7),
                "30d" => DateTime.UtcNow.AddDays(-30),
                _ => DateTime.MinValue
            };
            if (since != DateTime.MinValue)
                query = query.Where(c => c.OccurredAtUtc >= since);
        }

        if (!string.IsNullOrWhiteSpace(f.Direction))
        {
            var dir = f.Direction.ToLower();
            query = dir switch
            {
                "increase" => query.Where(c => c.ChangeType == ChangeType.FreeTierIncreased || c.ChangeType == ChangeType.ModelAdded || c.ChangeType == ChangeType.PriceDecreased),
                "decrease" => query.Where(c => c.ChangeType == ChangeType.FreeTierDecreased || c.ChangeType == ChangeType.ModelRemoved || c.ChangeType == ChangeType.PriceIncreased),
                _ => query
            };
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(c => c.OccurredAtUtc)
            .Skip((f.Page - 1) * f.PageSize)
            .Take(f.PageSize)
            .Select(c => new ChangeEventDto
            {
                Id = c.Id,
                ChangeType = c.ChangeType.ToString(),
                OccurredAtUtc = c.OccurredAtUtc,
                OldValue = c.OldValue,
                NewValue = c.NewValue,
                Confidence = c.Confidence.ToString(),
                ModelName = c.Model != null ? c.Model.Name : null,
                ProviderName = c.Provider != null ? c.Provider.Name : null,
                SourceUrl = c.Source != null ? c.Source.Url : null
            })
            .ToListAsync();

        return new PagedResult<ChangeEventDto>(items, total, f.Page, f.PageSize);
    }

    public async Task<ChangeEventDetailDto?> GetByIdAsync(Guid id)
    {
        var c = await _db.ChangeEvents.AsNoTracking()
            .Include(x => x.Model).Include(x => x.Provider)
            .Include(x => x.FreeOffer).Include(x => x.PricingPlan)
            .Include(x => x.Source)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (c is null) return null;

        return new ChangeEventDetailDto
        {
            Id = c.Id,
            ChangeType = c.ChangeType.ToString(),
            OccurredAtUtc = c.OccurredAtUtc,
            OldValue = c.OldValue,
            NewValue = c.NewValue,
            Confidence = c.Confidence.ToString(),
            ModelId = c.ModelId,
            ProviderId = c.ProviderId,
            FreeOfferId = c.FreeOfferId,
            PricingPlanId = c.PricingPlanId,
            SourceUrl = c.Source?.Url
        };
    }

    /// <summary>Counts changes in the last window — used for the home "recent changes" badge.</summary>
    public async Task<int> CountSinceAsync(DateTime sinceUtc) =>
        await _db.ChangeEvents.AsNoTracking().CountAsync(c => c.OccurredAtUtc >= sinceUtc);
}
