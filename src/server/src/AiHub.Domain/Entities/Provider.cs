using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A company/service hosting AI models (IDEA §11).
/// Each provider gets a profile and a prominent "what can I use here for free?" section.
/// </summary>
public class Provider : BaseEntity
{
    /// <summary>URL-friendly identifier, e.g. "openrouter".</summary>
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Website { get; set; }

    public string? ApiBaseUrl { get; set; }

    /// <summary>Object storage key for logo; served via MinIO presigned URL.</summary>
    public string? LogoStorageKey { get; set; }

    /// <summary>Free tier summary text for the provider page.</summary>
    public string? FreeTierSummary { get; set; }

    public bool ApiCompatible { get; set; }

    public bool OpenAiCompatible { get; set; }

    /// <summary>Reliability/community score 0-100.</summary>
    public int? ReliabilityScore { get; set; }

    public DateTime? LastVerifiedUtc { get; set; }
    public bool IsSponsored { get; set; }
    public string? AffiliateUrl { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    // Navigation
    public ICollection<ProviderModel> ProviderModels { get; set; } = new List<ProviderModel>();
    public ICollection<ChangeEvent> ChangeEvents { get; set; } = new List<ChangeEvent>();
    public ICollection<Source> Sources { get; set; } = new List<Source>();
}
