using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// An AI software/tool listing (IDEA §20).
/// </summary>
public class Tool : BaseEntity
{
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Category { get; set; }

    public bool IsFreeOrOpenSource { get; set; }

    public bool IsLocal { get; set; }

    public bool IsCloud { get; set; }

    public string? SupportedModels { get; set; }

    public string? OperatingSystem { get; set; }

    public string? License { get; set; }

    public string? PricingText { get; set; }

    public string? MainCapabilities { get; set; }

    public double? CommunityRating { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<Review> Reviews { get; set; } = new List<Review>();
}
