using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Point-in-time snapshot of a free offer's limits (IDEA §40, §13 historical changes).
/// </summary>
public class FreeTierSnapshot : BaseEntity
{
    public Guid FreeOfferId { get; set; }

    public int? RequestsPerMinute { get; set; }
    public int? RequestsPerDay { get; set; }
    public int? RequestsPerMonth { get; set; }
    public long? InputTokensPerMonth { get; set; }
    public long? OutputTokensPerMonth { get; set; }
    public long? CreditsPerMonth { get; set; }
    public AccessType AccessType { get; set; }

    public DateTime SnapshotAtUtc { get; set; } = DateTime.UtcNow;

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public FreeOffer FreeOffer { get; set; } = null!;
}
