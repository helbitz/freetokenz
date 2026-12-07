using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services.Verification;

public sealed record VerificationSummary(
    string Adapter,
    int ModelsCompared,
    int DiffsFound,
    int NewCandidates);

/// <summary>
/// Orchestrates one verification run (IDEA §10): fetch → evidence → provenance
/// (Source) → diff → CandidateChange queue for admin review (IDEA §39).
/// Deliberately conservative: it NEVER mutates pricing/offer rows itself —
/// LastVerifiedUtc only advances when a human approves a candidate (or the
/// pipeline graduates from review once adapter accuracy is proven).
/// </summary>
public sealed class VerificationService
{
    /// <summary>Machine-readable official source ⇒ high but not absolute confidence.</summary>
    private const int MachineSourceConfidence = 90;

    private readonly ApplicationDbContext _db;
    private readonly IEvidenceStore _evidence;
    private readonly IConfiguration _config;
    private readonly ILogger<VerificationService> _logger;

    public VerificationService(
        ApplicationDbContext db,
        IEvidenceStore evidence,
        IConfiguration config,
        ILogger<VerificationService> logger)
    {
        _db = db;
        _evidence = evidence;
        _config = config;
        _logger = logger;
    }

    public async Task<VerificationSummary> RunAdapterAsync(
        IProviderVerificationAdapter adapter, CancellationToken ct)
    {
        var snapshot = await adapter.FetchAsync(ct);
        if (snapshot is null) return new(adapter.AdapterId, 0, 0, 0);

        await _evidence.StoreAsync(adapter.AdapterId, snapshot.RawJson, ct);
        var source = await UpsertSourceAsync(snapshot, adapter);

        var aliases = _config.GetSection("Verification:SlugAliases")
                             .Get<Dictionary<string, string>>() ?? [];

        // Group models by effective provider (aggregators publish several vendors).
        var byProvider = snapshot.Models
            .GroupBy(m => aliases.GetValueOrDefault(
                (m.ProviderSlugOverride ?? snapshot.ProviderSlug).ToLowerInvariant(),
                (m.ProviderSlugOverride ?? snapshot.ProviderSlug).ToLowerInvariant()))
            .ToDictionary(g => g.Key, g => (IReadOnlyList<SnapshotModel>)g.ToList());

        var providerSlugs = byProvider.Keys.ToList();
        var providers = await _db.Providers
            .Where(p => providerSlugs.Contains(p.Slug))
            .ToDictionaryAsync(p => p.Slug, ct);

        var allDiffs = new List<(string Slug, ProposedChange Diff)>();
        var compared = 0;

        foreach (var (slug, models) in byProvider)
        {
            if (!providers.TryGetValue(slug, out var provider))
            {
                _logger.LogDebug(
                    "Verification[{Adapter}]: no Provider row for slug '{Slug}', {Count} models skipped",
                    adapter.AdapterId, slug, models.Count);
                continue;
            }

            compared += models.Count;

            var existing = await _db.ProviderModels
                .AsNoTracking()
                .Include(pm => pm.Model)
                .Include(pm => pm.PricingPlans)
                .Include(pm => pm.FreeOffers)
                .Where(pm => pm.ProviderId == provider.Id)
                .Select(pm => new ExistingModelState
                {
                    ProviderModelId = pm.Id,
                    ModelName = pm.Model.Name,
                    PricingPlanId = pm.PricingPlans.Select(p => (Guid?)p.Id).FirstOrDefault(),
                    InputUsdPerM = pm.PricingPlans.Select(p => (decimal?)p.InputCostPerM).FirstOrDefault(),
                    OutputUsdPerM = pm.PricingPlans.Select(p => (decimal?)p.OutputCostPerM).FirstOrDefault(),
                    FreeOfferId = pm.FreeOffers.Select(o => (Guid?)o.Id).FirstOrDefault(),
                    FreeRequestsPerDay = pm.FreeOffers.Select(o => (int?)o.RequestsPerDay).FirstOrDefault(),
                    ContextWindow = pm.FreeOffers.Select(o => (long?)o.ContextWindow).FirstOrDefault(),
                })
                .ToListAsync(ct);

            foreach (var d in SnapshotDiff.Inspect(existing, models))
                allDiffs.Add((slug, d));
        }

        var newCandidates = await QueueForReviewAsync(allDiffs, snapshot, adapter);
        source.VerifiedAtUtc = snapshot.FetchedAtUtc;

        await _db.SaveChangesAsync(ct);

        if (newCandidates > 0)
            _logger.LogInformation(
                "Verification[{Adapter}]: {Diffs} diffs, {New} new candidate changes queued for review",
                adapter.AdapterId, allDiffs.Count, newCandidates);

        return new(adapter.AdapterId, compared, allDiffs.Count, newCandidates);
    }

    private async Task<Source> UpsertSourceAsync(ProviderSnapshot snapshot, IProviderVerificationAdapter adapter)
    {
        var source = await _db.Sources.FirstOrDefaultAsync(s => s.Url == snapshot.SourceUrl);
        if (source is null)
        {
            source = new Source
            {
                Url = snapshot.SourceUrl,
                Type = SourceType.OfficialProvider,
                VerificationMethod = adapter.AdapterId,
                Confidence = ConfidenceLevel.ProviderReported,
            };
            _db.Sources.Add(source);
        }
        else
        {
            source.VerificationMethod = adapter.AdapterId;
        }
        return source;
    }

    private async Task<int> QueueForReviewAsync(
        List<(string Slug, ProposedChange Diff)> diffs,
        ProviderSnapshot snapshot,
        IProviderVerificationAdapter adapter)
    {
        if (diffs.Count == 0) return 0;

        // De-dupe against still-pending candidates for the same field + value.
        var targetIds = diffs.Select(d => d.Diff.TargetId).Distinct().ToList();
        var pending = (await _db.CandidateChanges
                .Where(c => c.Status == "Pending" && targetIds.Contains(c.TargetId!.Value))
                .Select(c => new { c.TargetId, c.TargetType, c.ProposedChange, c.ProposedNewValue })
                .ToListAsync())
            .Select(c => (c.TargetId, c.TargetType, c.ProposedChange, c.ProposedNewValue))
            .ToHashSet();

        var queued = 0;
        foreach (var (_, d) in diffs)
        {
            if (pending.Contains((d.TargetId, d.TargetType, d.Field, d.NewValue))) continue;
            pending.Add((d.TargetId, d.TargetType, d.Field, d.NewValue)); // also de-dupe within the run

            _db.CandidateChanges.Add(new CandidateChange
            {
                Source = $"verification:{adapter.AdapterId}",
                SourceUrl = snapshot.SourceUrl,
                TargetType = d.TargetType,
                TargetId = d.TargetId,
                ProposedChange = d.Field,
                ProposedOldValue = d.OldValue,
                ProposedNewValue = d.NewValue,
                Confidence = MachineSourceConfidence,
                Status = "Pending",
                DetectedAtUtc = snapshot.FetchedAtUtc,
            });
            queued++;
        }

        return queued;
    }
}
