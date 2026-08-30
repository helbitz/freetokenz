namespace AiHub.Domain.Common;

/// <summary>
/// Common base for all persisted entities. Provides a stable surrogate key
/// and audit timestamps used across the platform (created/updated tracking).
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
