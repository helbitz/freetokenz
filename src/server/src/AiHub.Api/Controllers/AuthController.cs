using System.Security.Claims;
using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>
/// Cookie-based account endpoints (IDEA §31, §63). Session cookie is HttpOnly +
/// SameSite=Lax (CSRF-safe for the same-site SPA); 401/403 are returned as JSON
/// instead of login redirects since this is an API.
/// </summary>
[ApiController]
[Route("api/auth")]
[Tags("Auth")]
public class AuthController : ControllerBase
{
    public const string SessionCookieScheme = CookieAuthenticationDefaults.AuthenticationScheme;

    private readonly AuthService _auth;
    private readonly RateLimiterService _limiter;

    public AuthController(AuthService auth, RateLimiterService limiter)
    {
        _auth = auth;
        _limiter = limiter;
    }

    [HttpPost("register")]
    [ProducesResponseType(typeof(ApiResponse<AuthUserDto>), 200)]
    public async Task<ActionResult<ApiResponse<AuthUserDto>>> Register([FromBody] RegisterRequest req)
    {
        var (user, error) = await _auth.RegisterAsync(req.Email, req.Password, req.DisplayName);
        if (user is null)
            return BadRequest(ApiResponse<AuthUserDto>.Fail("INVALID_REGISTRATION", error ?? "Registration failed", 400));

        await SignInAsync(user);
        return Ok(ApiResponse<AuthUserDto>.Ok(user));
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<AuthUserDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<AuthUserDto>), 401)]
    public async Task<ActionResult<ApiResponse<AuthUserDto>>> Login([FromBody] LoginRequest req)
    {
        // Throttle credential stuffing per source + account. The key deliberately
        // uses the connection IP, never a client-controlled header.
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var email = AuthService.NormalizeEmail(req.Email) ?? "unknown";
        if (!_limiter.TryAcquire($"auth-login:{ip}:{email}"))
            return StatusCode(429, ApiResponse<AuthUserDto>.Fail("RATE_LIMITED", "Too many login attempts. Try again later.", 429));

        var user = await _auth.LoginAsync(req.Email, req.Password);
        if (user is null)
            return Unauthorized(ApiResponse<AuthUserDto>.Fail("INVALID_CREDENTIALS", "Invalid email or password", 401));

        await SignInAsync(user);
        return Ok(ApiResponse<AuthUserDto>.Ok(user));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(SessionCookieScheme);
        return NoContent();
    }

    /// <summary>Current session (drives the SPA shell + route guards).</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<AuthUserDto>), 200)]
    public async Task<ActionResult<ApiResponse<AuthUserDto>>> Me()
    {
        var id = User.UserId();
        if (id is null) return Unauthorized(ApiResponse<AuthUserDto>.Fail("INVALID_SESSION", "Session is invalid", 401));

        var user = await _auth.GetByIdAsync(id.Value);
        if (user is null)
        {
            // Account vanished (deleted/banned) mid-session — drop the stale cookie.
            await HttpContext.SignOutAsync(SessionCookieScheme);
            return Unauthorized(ApiResponse<AuthUserDto>.Fail("INVALID_SESSION", "Session is no longer valid", 401));
        }
        return Ok(ApiResponse<AuthUserDto>.Ok(user));
    }

    private Task SignInAsync(AuthUserDto user)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.DisplayName ?? user.Email),
        };
        if (user.IsAdmin)
            claims.Add(new Claim(ClaimTypes.Role, CurrentUser.AdminRole));

        var identity = new ClaimsIdentity(claims, SessionCookieScheme, ClaimTypes.Name, ClaimTypes.Role);
        var principal = new ClaimsPrincipal(identity);

        return HttpContext.SignInAsync(SessionCookieScheme, principal, new AuthenticationProperties
        {
            IsPersistent = true,
            ExpiresUtc = DateTimeOffset.UtcNow.AddDays(14)
        });
    }
}
