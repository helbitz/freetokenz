using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A practical news article (IDEA §26).
/// </summary>
public class NewsArticle : BaseEntity
{
    public required string Slug { get; set; }

    public required string Title { get; set; }

    public string? Summary { get; set; }

    public string? ContentMarkdown { get; set; }

    public string? Category { get; set; } // ModelReleases, ProviderChanges, LocalAi, Tools, Industry

    /// <summary>Why users care — explicit field per IDEA §26.</summary>
    public string? WhyUsersCare { get; set; }

    /// <summary>Who is affected.</summary>
    public string? WhoIsAffected { get; set; }

    public string? TechnicalDetails { get; set; }

    public DateOnly? PublishedDate { get; set; }

    public string? MetaDescription { get; set; }

    public ICollection<Model> Models { get; set; } = new List<Model>();
    public ICollection<Source> Sources { get; set; } = new List<Source>();
    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;
}
