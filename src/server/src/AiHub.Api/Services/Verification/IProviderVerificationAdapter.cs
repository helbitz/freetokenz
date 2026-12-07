namespace AiHub.Api.Services.Verification;

/// <summary>
/// A provider adapter knows how to fetch and normalize one provider's own
/// published pricing/free-tier data (IDEA §10).
///
/// To add a provider: implement this interface, register it with
/// <c>AddHttpClient&lt;IProviderVerificationAdapter, YourAdapter&gt;()</c> in
/// Program.cs, and it is picked up by <see cref="ProviderVerificationJob"/>
/// automatically. Prefer machine-readable official endpoints (JSON pricing
/// APIs) over HTML scraping — they are the difference between 90-confidence
/// and guesswork.
/// </summary>
public interface IProviderVerificationAdapter
{
    /// <summary>Provider.Slug this adapter's data belongs to (unless per-model overrides).</summary>
    string ProviderSlug { get; }

    /// <summary>Short stable id persisted on candidate changes, e.g. "openrouter-api".</summary>
    string AdapterId { get; }

    /// <summary>
    /// Fetch and normalize the provider's published data.
    /// Return null to skip this run (unsupported region, transient error —
    /// adapters must never throw for expected failures; the job isolates them).
    /// </summary>
    Task<ProviderSnapshot?> FetchAsync(CancellationToken ct);
}
