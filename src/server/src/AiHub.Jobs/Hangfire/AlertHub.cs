using Microsoft.AspNetCore.SignalR;

namespace AiHub.Jobs.Hangfire;

/// <summary>
/// SignalR hub for real-time alert delivery to the Angular client (IDEA §14, §62).
/// Browser notifications flow through this hub once the client connects with a user/group.
/// </summary>
public class AlertHub : Hub
{
    /// <summary>Client joins a group keyed by user id to receive targeted alerts.</summary>
    public Task JoinUserGroup(string userId)
        => Groups.AddToGroupAsync(Context.ConnectionId, $"user:{userId}");

    public Task LeaveUserGroup(string userId)
        => Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user:{userId}");

    /// <summary>Server pushes an alert; clients receive via "ReceiveAlert".</summary>
    public Task SendAlertToUser(string userId, string payload)
        => Clients.Group($"user:{userId}").SendAsync("ReceiveAlert", payload);
}
