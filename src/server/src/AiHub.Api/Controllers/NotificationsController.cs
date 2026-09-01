using AiHub.Api.Services;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>Notification endpoints (IDEA §62).</summary>
[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly NotificationService _svc;

    public NotificationsController(NotificationService svc) => _svc = svc;

    [HttpGet("{userId:guid}")]
    public async Task<ActionResult<List<NotificationDto>>> GetNotifications(Guid userId, [FromQuery] int pageSize = 20)
        => Ok(await _svc.GetNotificationsAsync(userId, pageSize));

    [HttpPost("alerts")]
    public async Task<ActionResult<NotificationDto>> CreateAlert([FromBody] AlertDto dto)
        => Ok(await _svc.CreateAlertAsync(dto));

    [HttpPost("alerts/check")]
    public async Task<ActionResult<List<NotificationDto>>> CheckAlerts([FromBody] AlertCheckRequest request)
        => Ok(await _svc.CheckAlertsAsync(request.ChangeType, request.ModelId, request.ProviderId));

    [HttpPost("{id:guid}/{userId:guid}/read")]
    public async Task<ActionResult<bool>> MarkAsRead(Guid id, Guid userId)
        => Ok(await _svc.MarkAsReadAsync(id, userId));
}

public class AlertCheckRequest
{
    public required string ChangeType { get; set; }
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
}