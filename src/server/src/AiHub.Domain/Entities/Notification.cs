using AiHub.Domain;
using AiHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Domain.Entities;

using AiHub.Domain.Common;

/// <summary>
/// A notification delivered to a user (IDEA §62).
/// </summary>
public class Notification : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid? AlertId { get; set; }
    public required string EventType { get; set; }
    public required string Message { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}