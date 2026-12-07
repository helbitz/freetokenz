namespace AiHub.Api.Services.Verification;

/// <summary>What we currently store for one provider-hosted model, flattened for diffing.</summary>
public sealed record ExistingModelState
{
    public required Guid ProviderModelId { get; init; }
    public required string ModelName { get; init; }
    public Guid? PricingPlanId { get; init; }
    public decimal? InputUsdPerM { get; init; }
    public decimal? OutputUsdPerM { get; init; }
    public Guid? FreeOfferId { get; init; }
    public int? FreeRequestsPerDay { get; init; }
    public long? ContextWindow { get; init; }
}

/// <summary>A single field-level difference the pipeline wants admin review on.</summary>
public sealed record ProposedChange
{
    public required string TargetType { get; init; }   // PricingPlan | FreeOffer
    public required Guid TargetId { get; init; }
    public required string Field { get; init; }        // InputCostPerM | OutputCostPerM | RequestsPerDay | ContextWindow | add_offer
    public string? OldValue { get; init; }
    public required string NewValue { get; init; }
    public required string Description { get; init; }
}

/// <summary>
/// Pure comparison between a provider snapshot and what is stored. No database,
/// no clock — deterministic and unit-testable. Matching is by model name
/// (case-insensitive); unknown models are ignored (auto-creating catalogue
/// entries is an editorial decision, not an automated one).
/// </summary>
public static class SnapshotDiff
{
    public static List<ProposedChange> Inspect(
        IEnumerable<ExistingModelState> existing,
        IEnumerable<SnapshotModel> snapshot)
    {
        var byName = existing.ToDictionary(
            e => NormalizeName(e.ModelName), StringComparer.OrdinalIgnoreCase);

        var changes = new List<ProposedChange>();

        foreach (var s in snapshot)
        {
            if (!byName.TryGetValue(NormalizeName(s.ModelName), out var e)) continue; // new model — editorial, not automated

            // ---- Paid pricing (first plan only in the skeleton) ----
            if (s.InputUsdPerM is { } input && e.InputUsdPerM is { } curIn && curIn != input)
                changes.Add(new ProposedChange
                {
                    TargetType = "PricingPlan", TargetId = e.PricingPlanId ?? e.ProviderModelId,
                    Field = "InputCostPerM",
                    OldValue = Fmt(curIn), NewValue = Fmt(input),
                    Description = $"{e.ModelName}: input price ${curIn} → ${input} per 1M tokens",
                });

            if (s.OutputUsdPerM is { } output && e.OutputUsdPerM is { } curOut && curOut != output)
                changes.Add(new ProposedChange
                {
                    TargetType = "PricingPlan", TargetId = e.PricingPlanId ?? e.ProviderModelId,
                    Field = "OutputCostPerM",
                    OldValue = Fmt(curOut), NewValue = Fmt(output),
                    Description = $"{e.ModelName}: output price ${curOut} → ${output} per 1M tokens",
                });

            // ---- Free tier ----
            if (s.HasFreeTier && e.FreeOfferId is null)
            {
                changes.Add(new ProposedChange
                {
                    TargetType = "FreeOffer", TargetId = e.ProviderModelId,
                    Field = "add_offer", NewValue = s.FreeAccessType ?? "FreeTier",
                    Description = $"{e.ModelName}: provider now lists free access ({s.FreeAccessType ?? "FreeTier"}) — review and add offer",
                });
            }
            else if (s.HasFreeTier && e.FreeOfferId is { } offerId)
            {
                if (s.FreeRequestsPerDay is { } rpd && e.FreeRequestsPerDay is { } curRpd && curRpd != rpd)
                    changes.Add(new ProposedChange
                    {
                        TargetType = "FreeOffer", TargetId = offerId, Field = "RequestsPerDay",
                        OldValue = curRpd.ToString(), NewValue = rpd.ToString(),
                        Description = $"{e.ModelName}: free requests/day {curRpd} → {rpd}",
                    });

                if (s.ContextWindow is { } ctx && e.ContextWindow is { } curCtx && curCtx != ctx)
                    changes.Add(new ProposedChange
                    {
                        TargetType = "FreeOffer", TargetId = offerId, Field = "ContextWindow",
                        OldValue = curCtx.ToString(), NewValue = ctx.ToString(),
                        Description = $"{e.ModelName}: free-tier context window {curCtx} → {ctx}",
                    });
            }
            // NOTE: absence of a free tier in one source never proposes deletion —
            // another channel (chat app, credits) may legitimately still be free.
        }

        return changes;
    }

    private static string Fmt(decimal v) => v.ToString("0.####", System.Globalization.CultureInfo.InvariantCulture);

    /// <summary>
    /// Providers name the same model differently ("GPT-4o Mini" vs "GPT-4o-mini"):
    /// case-fold and treat hyphens/spaces as equivalent before matching.
    /// </summary>
    internal static string NormalizeName(string name) =>
        string.Join(' ', name.Replace('-', ' ').Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries))
            .ToLowerInvariant();
}
