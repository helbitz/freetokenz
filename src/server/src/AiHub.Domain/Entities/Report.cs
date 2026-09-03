using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Community moderation report (IDEA §64).
/// </summary>
public class Report : BaseEntity
{
    /// <summary>Entity type being reported: Model, Provider, FreeOffer, Review, ForumPost, etc.</summary>
    public required string EntityType { get; set; }

    /// <summary>Target entity id.</summary>
    public Guid? EntityId { get; set; }

    /// <summary>Short reason: spam, inaccurate, offensive, etc.</summary>
    public required string Reason { get; set; }

    /// <summary>Optional free-text details.</summary>
    public string? Details { get; set; }

    /// <summary>Pending, Reviewed, Resolved, Dismissed.</summary>
    public string Status { get; set; } = "Pending";

    /// <summary>Admin resolution note.</summary>
    public string? ResolutionNote { get; set; }

    /// <summary>Reporter user id, if authenticated.</summary>
    public Guid? ReporterUserId { get; set; }
}
