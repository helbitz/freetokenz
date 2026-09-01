namespace AiHub.Shared.Dtos;

// ---- Notification DTO (IDEA §62) ----
public class NotificationDto
{
    public Guid Id { get; set; }
    public Guid? AlertId { get; set; }
    public Guid UserId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public required string Message { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}