namespace AiHub.Domain.Entities;

using AiHub.Domain.Common;

/// <summary>
/// Recommendation result for the "Find My AI" wizard (IDEA §25).
/// </summary>
public class Recommendation
{
    public Guid Id { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public string? ModelSlug { get; set; }
    public string? ProviderSlug { get; set; }
    public string? RuntimeSlug { get; set; }
    public string? Quantization { get; set; }
    public string? Reasoning { get; set; }
    public double? Score { get; set; }
    public required string RecommendationType { get; set; } // local, cloud, hybrid
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}