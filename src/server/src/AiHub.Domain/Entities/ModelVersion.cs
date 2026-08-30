using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A specific version of a model (IDEA §9, §37 ModelVersion).
/// </summary>
public class ModelVersion : BaseEntity
{
    public Guid ModelId { get; set; }

    public required string VersionTag { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public double? ParameterCountB { get; set; }

    public double? ActiveParametersB { get; set; }

    public long? ContextWindow { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public DateTime? LastVerifiedUtc { get; set; }

    // Navigation
    public Model Model { get; set; } = null!;
}
