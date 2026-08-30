using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Junction: a model hosted by a provider (IDEA §37 ProviderModel).
/// The same model can appear on many providers.
/// </summary>
public class ProviderModel : BaseEntity
{
    public Guid ProviderId { get; set; }

    public Guid ModelId { get; set; }

    public bool IsAvailable { get; set; } = true;

    public DateTime? LastVerifiedUtc { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    // Navigation
    public Provider Provider { get; set; } = null!;
    public Model Model { get; set; } = null!;
    public ICollection<FreeOffer> FreeOffers { get; set; } = new List<FreeOffer>();
    public ICollection<PricingPlan> PricingPlans { get; set; } = new List<PricingPlan>();
}
