using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Junction: model ↔ capability with a 0-10 score (IDEA §9, §30 review-style scores).
/// </summary>
public class ModelCapability : BaseEntity
{
    public Guid ModelId { get; set; }

    public Guid CapabilityId { get; set; }

    /// <summary>0-10 capability score.</summary>
    public double? Score { get; set; }

    public Model Model { get; set; } = null!;
    public Capability Capability { get; set; } = null!;
}
