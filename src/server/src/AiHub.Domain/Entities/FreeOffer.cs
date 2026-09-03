using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A particular free access arrangement for a model through a provider (IDEA §7, §8).
/// </summary>
public class FreeOffer : BaseEntity
{
    public Guid ProviderModelId { get; set; }

    public AccessType AccessType { get; set; }

    public SignupRequirement SignupRequirement { get; set; } = SignupRequirement.AccountRequired;

    public AccessChannel Channels { get; set; }

    public CapabilityFlags Capabilities { get; set; }

    // ---- Exact limits (nullable where unknown) ----
    public int? RequestsPerMinute { get; set; }

    public int? RequestsPerDay { get; set; }

    public int? RequestsPerMonth { get; set; }

    public long? InputTokensPerMonth { get; set; }

    public long? OutputTokensPerMonth { get; set; }

    public long? CreditsPerMonth { get; set; }

    public long? ContextWindow { get; set; }

    public bool RequiresPaymentMethod { get; set; }

    public bool RateLimited { get; set; }
    public bool IsSponsored { get; set; }
    public string? AffiliateUrl { get; set; }

    /// <summary>Free/restrictions text, e.g. commercial use restrictions.</summary>
    public string? Restrictions { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public DateTime? LastVerifiedUtc { get; set; }

    // Navigation
    public ProviderModel ProviderModel { get; set; } = null!;
    public ICollection<FreeTierSnapshot> Snapshots { get; set; } = new List<FreeTierSnapshot>();
    public ICollection<ChangeEvent> ChangeEvents { get; set; } = new List<ChangeEvent>();
    public ICollection<Source> Sources { get; set; } = new List<Source>();
    public ICollection<Watchlist> Watchlists { get; set; } = new List<Watchlist>();
}
