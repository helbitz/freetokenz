using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Notification engine (IDEA §62): Event → EventType → AffectedModelOrProvider →
/// MatchingWatchlists → NotificationQueue → Delivery (email + browser).
/// </summary>
public class NotificationService
{
    private readonly ApplicationDbContext _db;

    public NotificationService(ApplicationDbContext db) => _db = db;

    /// <summary>Get active alerts for a user.</summary>
    public async Task<List<AlertDto>> GetAlertsAsync(Guid userId)
    {
        return await _db.Alerts.AsNoTracking()
            .Where(a => a.UserId == userId && a.IsActive)
            .Select(a => new AlertDto
            {
                Id = a.Id, UserId = a.UserId, Condition = a.Condition,
                ModelId = a.ModelId, ProviderId = a.ProviderId,
                EmailEnabled = a.EmailEnabled, BrowserEnabled = a.BrowserEnabled,
                IsActive = a.IsActive, LastTriggeredUtc = a.LastTriggeredUtc
            })
            .ToListAsync();
    }

    /// <summary>Create a new alert condition.</summary>
    public async Task<AlertDto> CreateAlertAsync(AlertDto dto)
    {
        var alert = new Alert
        {
            UserId = dto.UserId, Condition = dto.Condition,
            ModelId = dto.ModelId, ProviderId = dto.ProviderId,
            EmailEnabled = dto.EmailEnabled, BrowserEnabled = dto.BrowserEnabled,
            IsActive = true
        };
        _db.Alerts.Add(alert);
        await _db.SaveChangesAsync();
        return new AlertDto { Id = alert.Id, UserId = alert.UserId, Condition = alert.Condition, ModelId = alert.ModelId, ProviderId = alert.ProviderId, EmailEnabled = alert.EmailEnabled, BrowserEnabled = alert.BrowserEnabled, IsActive = alert.IsActive };
    }

    /// <summary>Check all active alerts against a detected change.</summary>
    public async Task<List<NotificationDto>> CheckAlertsAsync(string changeType, Guid? modelId, Guid? providerId)
    {
        var query = _db.Alerts.AsNoTracking()
            .Where(a => a.IsActive)
            .AsQueryable();

        if (modelId.HasValue) query = query.Where(a => a.ModelId == modelId);
        if (providerId.HasValue) query = query.Where(a => a.ProviderId == providerId);

        var matchingAlerts = await query.ToListAsync();
        var notifications = new List<NotificationDto>();

        foreach (var alert in matchingAlerts)
        {
            if (MatchesCondition(alert.Condition, changeType))
            {
                var notif = new NotificationDto
                {
                    Id = Guid.NewGuid(),
                    AlertId = alert.Id,
                    UserId = alert.UserId,
                    EventType = changeType,
                    Message = $"Alert triggered: {alert.Condition}",
                    IsRead = false,
                    CreatedAtUtc = DateTime.UtcNow
                };
                notifications.Add(notif);

                // Update alert
                alert.LastTriggeredUtc = DateTime.UtcNow;
            }
        }

        if (notifications.Any())
        {
            var entities = notifications.Select(n => new Notification
            {
                UserId = n.UserId, AlertId = n.AlertId,
                EventType = n.EventType, Message = n.Message,
                IsRead = n.IsRead, CreatedAtUtc = n.CreatedAtUtc
            }).ToList();
            _db.Notifications.AddRange(entities);
            await _db.SaveChangesAsync();
        }

        return notifications;
    }

    /// <summary>Get notifications for a user.</summary>
    public async Task<List<NotificationDto>> GetNotificationsAsync(Guid userId, int pageSize = 20)
    {
        return await _db.Notifications.AsNoTracking()
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAtUtc)
            .Take(pageSize)
            .Select(n => new NotificationDto
            {
                Id = n.Id, AlertId = n.AlertId, UserId = n.UserId,
                EventType = n.EventType, Message = n.Message,
                IsRead = n.IsRead, CreatedAtUtc = n.CreatedAtUtc
            })
            .ToListAsync();
    }

    /// <summary>Mark a notification as read.</summary>
    public async Task<bool> MarkAsReadAsync(Guid id, Guid userId)
    {
        var n = await _db.Notifications.FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
        if (n is null) return false;
        n.IsRead = true;
        await _db.SaveChangesAsync();
        return true;
    }

    private static bool MatchesCondition(string condition, string changeType)
    {
        return condition.ToLower() switch
        {
            "modelbecomesfree" => changeType.Contains("Free") || changeType.Contains("Added"),
            "providerreducesfreequota" => changeType.Contains("FreeTierDecreased"),
            "cheaperproviderappears" => changeType.Contains("PriceDecreased"),
            "modelavailableinapi" => changeType.Contains("Added"),
            _ => true
        };
    }
}