using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Provenance source for any data point (IDEA §38).
/// Every dynamic AI data point should ideally have provenance.
/// </summary>
public class Source : BaseEntity
{
    public required string Url { get; set; }

    public SourceType Type { get; set; }

    public DateTime DiscoveredAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime? VerifiedAtUtc { get; set; }

    public string? VerificationMethod { get; set; }

    public Guid? ReviewerUserId { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<Provider> Providers { get; set; } = new List<Provider>();
    public ICollection<Model> Models { get; set; } = new List<Model>();
    public ICollection<FreeOffer> FreeOffers { get; set; } = new List<FreeOffer>();
    public ICollection<PricingPlan> PricingPlans { get; set; } = new List<PricingPlan>();
    public ICollection<BenchmarkResult> BenchmarkResults { get; set; } = new List<BenchmarkResult>();
    public ICollection<NewsArticle> NewsArticles { get; set; } = new List<NewsArticle>();
    public ICollection<ChangeEvent> ChangeEvents { get; set; } = new List<ChangeEvent>();
}
