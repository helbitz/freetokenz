namespace AiHub.Domain.Entities;

using AiHub.Domain.Common;

/// <summary>
/// A candidate change from an external source (IDEA §39).
/// Requires admin review before applying to the database.
/// </summary>
public class CandidateChange : BaseEntity
{
    public required string Source { get; set; }
    public string? SourceUrl { get; set; }
    public required string TargetType { get; set; }
    public Guid? TargetId { get; set; }
    public required string ProposedChange { get; set; }
    public string? ProposedOldValue { get; set; }
    public string? ProposedNewValue { get; set; }
    public int? Confidence { get; set; }
    public required string Status { get; set; } // Pending, Approved, Rejected
    public DateTime DetectedAtUtc { get; set; } = DateTime.UtcNow;

    public Guid? ApprovedById { get; set; }
    public DateTime? ApprovedAtUtc { get; set; }
}