namespace AiHub.Api.Services.Verification;

/// <summary>
/// One model entry normalized from a provider's own published data (IDEA §10
/// verification pipeline). Adapters translate provider-specific formats into
/// this shape; the diff engine compares it against what we store.
/// Nothing here is applied to the database directly — differences become
/// <c>CandidateChange</c> rows for admin review (IDEA §39).
/// </summary>
public sealed record SnapshotModel
{
    /// <summary>Human model name as we would store it, e.g. "GPT-4o Mini".</summary>
    public required string ModelName { get; init; }

    /// <summary>
    /// Aggregators (e.g. OpenRouter) publish many vendors' models; set this to
    /// the underlying vendor slug so the snapshot joins the right Provider row.
    /// Null means the snapshot belongs to the adapter's own provider.
    /// </summary>
    public string? ProviderSlugOverride { get; init; }

    /// <summary>USD per 1M input tokens (paid API pricing), null if unknown.</summary>
    public decimal? InputUsdPerM { get; init; }

    /// <summary>USD per 1M output tokens (paid API pricing), null if unknown.</summary>
    public decimal? OutputUsdPerM { get; init; }

    /// <summary>Whether the provider currently offers any free access to this model.</summary>
    public bool HasFreeTier { get; init; }

    /// <summary>Free-access descriptor if known (mapped to AccessType when reviewed).</summary>
    public string? FreeAccessType { get; init; }

    public int? FreeRequestsPerDay { get; init; }

    public long? ContextWindow { get; init; }
}

/// <summary>
/// A point-in-time capture from one source. RawJson is retained as evidence
/// via <see cref="IEvidenceStore"/> so every proposed change is reproducible.
/// </summary>
public sealed record ProviderSnapshot
{
    public required string ProviderSlug { get; init; }
    public required string SourceUrl { get; init; }
    public required DateTime FetchedAtUtc { get; init; }
    public required string RawJson { get; init; }
    public required IReadOnlyList<SnapshotModel> Models { get; init; }
}
