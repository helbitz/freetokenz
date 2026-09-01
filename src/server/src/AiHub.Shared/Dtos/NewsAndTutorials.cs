namespace AiHub.Shared.Dtos;

// NewsArticle DTOs (IDEA §26)
public class NewsSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Summary { get; set; }
    public string? Category { get; set; }
    public string? WhyUsersCare { get; set; }
    public string? WhoIsAffected { get; set; }
    public string? TechnicalDetails { get; set; }
    public DateOnly? PublishedDate { get; set; }
    public string? MetaDescription { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

public class NewsDetailDto : NewsSummaryDto
{
    public string? ContentMarkdown { get; set; }
}

// Tutorial DTOs (IDEA §27)
public class TutorialSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Summary { get; set; }
    public string? Difficulty { get; set; }
    public string? EstimatedTime { get; set; }
    public string? RequiredHardware { get; set; }
    public string? OperatingSystem { get; set; }
    public string? ModelsTested { get; set; }
    public DateOnly? LastTested { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

public class TutorialDetailDto : TutorialSummaryDto
{
    public string? ContentMarkdown { get; set; }
    public string? SoftwareVersions { get; set; }
    public int Version { get; set; }
}

// Wiki glossary DTOs (IDEA §28)
public class WikiGlossaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Summary { get; set; }
    public string? Category { get; set; }
    public string? ContentMarkdown { get; set; }
    public List<string> RelatedModels { get; set; } = new();
    public List<string> RelatedTutorials { get; set; } = new();
}

public class WikiEntryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Term { get; set; } = string.Empty;
    public string? Definition { get; set; }
    public string? Category { get; set; }
    public List<string> SeeAlso { get; set; } = new();
}
