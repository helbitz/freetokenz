using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// An actionable tutorial/guide (IDEA §27).
/// </summary>
public class Tutorial : BaseEntity
{
    public required string Slug { get; set; }

    public required string Title { get; set; }

    public string? Summary { get; set; }

    public string? ContentMarkdown { get; set; }

    public string? Difficulty { get; set; } // Beginner, Intermediate, Advanced

    public string? EstimatedTime { get; set; }

    public string? RequiredHardware { get; set; }

    public string? OperatingSystem { get; set; }

    public string? SoftwareVersions { get; set; }

    public string? ModelsTested { get; set; }

    public DateOnly? LastTested { get; set; }

    /// <summary>SEO metadata.</summary>
    public string? MetaDescription { get; set; }

    public int Version { get; set; } = 1;

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<Model> Models { get; set; } = new List<Model>();
}
