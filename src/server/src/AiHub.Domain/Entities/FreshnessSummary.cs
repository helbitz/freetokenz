using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Data freshness summary (IDEA §40). Aggregated counts by freshness category.
/// Projection/compute type only — intentionally NOT an EF-mapped entity
/// (DetectionService computes it into FreshnessSummaryDto on demand).
/// </summary>
public class FreshnessSummary
{
    public int VerifiedLessThan24h { get; set; }
    public int Verified1To7Days { get; set; }
    public int Verified7To30Days { get; set; }
    public int Outdated { get; set; }
    public int Total { get; set; }
}