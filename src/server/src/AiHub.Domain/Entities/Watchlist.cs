using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A user's watch target (IDEA §14, §31, §37 Watchlist).
/// </summary>
public class Watchlist : BaseEntity
{
    public Guid UserId { get; set; }

    public Guid? ModelId { get; set; }

    public Guid? ProviderId { get; set; }

    public Guid? FreeOfferId { get; set; }

    public Guid? PricingPlanId { get; set; }

    public string? WatchKind { get; set; } // Model, Provider, FreeOffer, Price, Tool, Agent

    public User User { get; set; } = null!;
    public Model? Model { get; set; }
    public Provider? Provider { get; set; }
    public FreeOffer? FreeOffer { get; set; }
    public PricingPlan? PricingPlan { get; set; }
}
