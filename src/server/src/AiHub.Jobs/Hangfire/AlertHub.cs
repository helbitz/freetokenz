using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace AiHub.Jobs.Hangfire;

/// <summary>
/// SignalR hub for real-time alert delivery to the Angular client (IDEA §14, §62).
/// Clients must hold a session cookie to connect; a client may only join the
/// group for its OWN user id (admins may join any), otherwise any connection
/// could eavesdrop on another user's targeted alerts.
/// </summary>
[Authorize]
public class AlertHub : Hub
{
    /// <summary>Client joins a group keyed by user id to receive targeted alerts.</summary>
    public Task JoinUserGroup(string userId)
    {
        EnsureSelfOrAdmin(userId);
        return Groups.AddToGroupAsync(Context.ConnectionId, $"user:{userId}");
    }

    public Task LeaveUserGroup(string userId)
    {
        EnsureSelfOrAdmin(userId);
        return Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user:{userId}");
    }

    /// <summary>Server-side push; restricted to admins when invoked from a client.</summary>
    [Authorize(Roles = "Admin")]
    public Task SendAlertToUser(string userId, string payload)
        => Clients.Group($"user:{userId}").SendAsync("ReceiveAlert", payload);

    private void EnsureSelfOrAdmin(string userId)
    {
        var subject = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = Context.User?.IsInRole("Admin") ?? false;
        if (!isAdmin && (!Guid.TryParse(userId, out var parsed) || parsed.ToString() != subject))
            throw new HubException("You may only join your own alert group.");
    }
}
