using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A commercial pricing plan for a model on a provider (IDEA §12).
/// </summary>
public class PricingPlan : BaseEntity
{
    public Guid ProviderModelId { get; set; }

    public required string Name { get; set; }

    /// <summary>USD per 1M input tokens.</summary>
    public decimal? InputCostPerM { get; set; }

    /// <summary>USD per 1M output tokens.</summary>
    public decimal? OutputCostPerM { get; set; }

    /// <summary>USD per 1M cached input tokens.</summary>
    public decimal? CachedInputCostPerM { get; set; }

    /// <summary>USD per 1M tokens under batch pricing.</summary>
    public decimal? BatchCostPerM { get; set; }

    public bool HasFreeTier { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public DateTime? LastVerifiedUtc { get; set; }

    // Navigation
    public ProviderModel ProviderModel { get; set; } = null!;
    public ICollection<PricingSnapshot> Snapshots { get; set; } = new List<PricingSnapshot>();
    public ICollection<ChangeEvent> ChangeEvents { get; set; } = new List<ChangeEvent>();
    public ICollection<Source> Sources { get; set; } = new List<Source>();
}
