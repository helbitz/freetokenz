using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A change event — the core differentiating feature (IDEA §13, §62).
/// Feeds the public "AI Free Tier Changes" page and the alert/notification pipeline.
/// </summary>
public class ChangeEvent : BaseEntity
{
    public ChangeType ChangeType { get; set; }

    public Guid? ModelId { get; set; }

    public Guid? ProviderId { get; set; }

    public Guid? FreeOfferId { get; set; }

    public Guid? PricingPlanId { get; set; }

    public DateTime OccurredAtUtc { get; set; } = DateTime.UtcNow;

    public string? OldValue { get; set; }

    public string? NewValue { get; set; }

    public Guid? SourceId { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public bool ManuallyVerified { get; set; }

    public Model? Model { get; set; }
    public Provider? Provider { get; set; }
    public FreeOffer? FreeOffer { get; set; }
    public PricingPlan? PricingPlan { get; set; }
    public Source? Source { get; set; }
}
