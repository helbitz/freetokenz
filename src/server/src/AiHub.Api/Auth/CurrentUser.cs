using System.Security.Claims;

namespace AiHub.Api;

/// <summary>
/// Helpers for reading the authenticated identity out of request/principal.
/// The authenticated user id is the ONLY trusted source for user-owned
/// operations — ids supplied in bodies/queries are always overwritten.
/// </summary>
public static class CurrentUser
{
    public const string AdminRole = "Admin";

    public static Guid? UserId(this ClaimsPrincipal user) =>
        Guid.TryParse(user.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    public static string? Email(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.Email);

    public static bool IsAdmin(this ClaimsPrincipal user) => user.IsInRole(AdminRole);
}
