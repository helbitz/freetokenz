namespace AiHub.Shared.Dtos;

// ---- Candidate Change DTO (IDEA §39) ----
public class CandidateChangeDto
{
    public Guid Id { get; set; }
    public required string Source { get; set; }
    public string? SourceUrl { get; set; }
    public required string TargetType { get; set; }
    public Guid? TargetId { get; set; }
    public required string ProposedChange { get; set; }
    public string? ProposedOldValue { get; set; }
    public string? ProposedNewValue { get; set; }
    public int? Confidence { get; set; }
    public required string Status { get; set; }
    public DateTime DetectedAtUtc { get; set; } = DateTime.UtcNow;
    public Guid? ApprovedById { get; set; }
    public DateTime? ApprovedAtUtc { get; set; }
}

// ---- Freshness Summary DTO (IDEA §40) ----
public class FreshnessSummaryDto
{
    public int VerifiedLessThan24h { get; set; }
    public int Verified1To7Days { get; set; }
    public int Verified7To30Days { get; set; }
    public int Outdated { get; set; }
    public int Total { get; set; }
}