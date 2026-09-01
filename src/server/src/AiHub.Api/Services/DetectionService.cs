using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Change detection & data freshness (IDEA §13, §40).
/// </summary>
public class DetectionService
{
    private readonly ApplicationDbContext _db;

    public DetectionService(ApplicationDbContext db) => _db = db;

    /// <summary>Get data freshness summary per freshness category (§40).</summary>
    public async Task<FreshnessSummaryDto> GetFreshnessSummaryAsync()
    {
        var now = DateTime.UtcNow;
        var verifiedLessThan24h = await _db.Providers.CountAsync(p => p.LastVerifiedUtc >= now.AddHours(-24));
        var verified1To7Days = await _db.Providers.CountAsync(p => p.LastVerifiedUtc >= now.AddDays(-7) && p.LastVerifiedUtc < now.AddHours(-24));
        var verified7To30Days = await _db.Providers.CountAsync(p => p.LastVerifiedUtc >= now.AddDays(-30) && p.LastVerifiedUtc < now.AddDays(-7));
        var outdated = await _db.Providers.CountAsync(p => p.LastVerifiedUtc < now.AddDays(-30) || p.LastVerifiedUtc == null);
        var total = await _db.Providers.CountAsync();

        return new FreshnessSummaryDto
        {
            VerifiedLessThan24h = verifiedLessThan24h,
            Verified1To7Days = verified1To7Days,
            Verified7To30Days = verified7To30Days,
            Outdated = outdated,
            Total = total
        };
    }

    /// <summary>Get change events in a time window.</summary>
    public async Task<List<ChangeEventDto>> GetChangesSinceAsync(DateTime sinceUtc, int pageSize = 50)
    {
        return await _db.ChangeEvents.AsNoTracking()
            .Include(c => c.Model).Include(c => c.Provider)
            .Where(c => c.OccurredAtUtc >= sinceUtc)
            .OrderByDescending(c => c.OccurredAtUtc)
            .Take(pageSize)
            .Select(c => new ChangeEventDto
            {
                Id = c.Id, ChangeType = c.ChangeType.ToString(),
                OccurredAtUtc = c.OccurredAtUtc, OldValue = c.OldValue,
                NewValue = c.NewValue, Confidence = c.Confidence.ToString(),
                ModelName = c.Model != null ? c.Model.Name : null,
                ProviderName = c.Provider != null ? c.Provider.Name : null
            })
            .ToListAsync();
    }
}