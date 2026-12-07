using AiHub.Api;
using AiHub.Api.Services;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>
/// Notification endpoints (IDEA §62). Reads are owner/admin only; the
/// alert-check trigger mutates other users' data so it is admin-only.
/// </summary>
[ApiController]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private readonly NotificationService _svc;

    public NotificationsController(NotificationService svc) => _svc = svc;

    private Guid CurrentId => User.UserId() ?? Guid.Empty;

    [HttpGet("{userId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetNotifications(Guid userId, [FromQuery] int pageSize = 20)
    {
        if (User.UserId() != userId && !User.IsAdmin()) return Forbid();
        return Ok(await _svc.GetNotificationsAsync(userId, pageSize));
    }

    [HttpPost("alerts")]
    [Authorize]
    public async Task<ActionResult<NotificationDto>> CreateAlert([FromBody] AlertDto dto)
    {
        dto.UserId = CurrentId; // session wins over the body
        return Ok(await _svc.CreateAlertAsync(dto));
    }

    /// <summary>Evaluates a content change against ALL users' alert rules —
    /// effectively a pipeline trigger, so admins only.</summary>
    [HttpPost("alerts/check")]
    [Authorize(Roles = CurrentUser.AdminRole)]
    public async Task<ActionResult<List<NotificationDto>>> CheckAlerts([FromBody] AlertCheckRequest request)
        => Ok(await _svc.CheckAlertsAsync(request.ChangeType, request.ModelId, request.ProviderId));

    [HttpPost("{id:guid}/read")]
    [Authorize]
    public async Task<ActionResult<bool>> MarkAsRead(Guid id)
        => Ok(await _svc.MarkAsReadAsync(id, CurrentId));
}

public class AlertCheckRequest
{
    public required string ChangeType { get; set; }
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
}
