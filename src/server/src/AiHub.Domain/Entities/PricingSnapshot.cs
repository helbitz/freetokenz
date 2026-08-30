using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Point-in-time snapshot of a pricing plan (IDEA §40).
/// </summary>
public class PricingSnapshot : BaseEntity
{
    public Guid PricingPlanId { get; set; }

    public decimal? InputCostPerM { get; set; }
    public decimal? OutputCostPerM { get; set; }
    public decimal? CachedInputCostPerM { get; set; }
    public decimal? BatchCostPerM { get; set; }

    public DateTime SnapshotAtUtc { get; set; } = DateTime.UtcNow;

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public PricingPlan PricingPlan { get; set; } = null!;
}
