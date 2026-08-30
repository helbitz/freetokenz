using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A normalized AI model independent of any provider (IDEA §9).
/// A model can exist on multiple providers (ProviderModel junction).
/// </summary>
public class Model : BaseEntity
{
    /// <summary>URL-friendly identifier, e.g. "qwen3".</summary>
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Developer { get; set; }

    public string? Family { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public ArchitectureKind Architecture { get; set; } = ArchitectureKind.Dense;

    /// <summary>Total parameter count in billions.</summary>
    public double? ParameterCountB { get; set; }

    /// <summary>Active parameters for MoE models.</summary>
    public double? ActiveParametersB { get; set; }

    public long? ContextWindow { get; set; }

    public Modality Modalities { get; set; }

    public string? License { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public DateTime? LastVerifiedUtc { get; set; }

    // Navigation
    public ICollection<ModelVersion> Versions { get; set; } = new List<ModelVersion>();
    public ICollection<ProviderModel> ProviderModels { get; set; } = new List<ProviderModel>();
    public ICollection<ModelCapability> Capabilities { get; set; } = new List<ModelCapability>();
    public ICollection<ModelQuantization> Quantizations { get; set; } = new List<ModelQuantization>();
    public ICollection<ModelRuntime> Runtimes { get; set; } = new List<ModelRuntime>();
    public ICollection<BenchmarkResult> BenchmarkResults { get; set; } = new List<BenchmarkResult>();
    public ICollection<CommunityBenchmark> CommunityBenchmarks { get; set; } = new List<CommunityBenchmark>();
    public ICollection<ChangeEvent> ChangeEvents { get; set; } = new List<ChangeEvent>();
    public ICollection<Source> Sources { get; set; } = new List<Source>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Tutorial> Tutorials { get; set; } = new List<Tutorial>();
    public ICollection<NewsArticle> NewsArticles { get; set; } = new List<NewsArticle>();
    public ICollection<Watchlist> Watchlists { get; set; } = new List<Watchlist>();
}
