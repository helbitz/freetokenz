using AiHub.Api;
using AiHub.Api.Services;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>
/// Community & accounts endpoints (IDEA §31–§32, §30, §22, §29).
/// Everything user-owned is keyed off the authenticated session — ids in
/// bodies/queries are never trusted. Reads of profiles/watchlists/alerts are
/// restricted to the owner or an admin (PII, §31).
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class CommunityController : ControllerBase
{
    private readonly CommunityService _svc;

    public CommunityController(CommunityService svc) => _svc = svc;

    /// <summary>null when the caller may act as this user id; 403 otherwise.</summary>
    private IActionResult? RequireSelfOrAdmin(Guid userId) =>
        (User.UserId() == userId || User.IsAdmin()) ? null : Forbid();

    private Guid CurrentId => User.UserId() ?? Guid.Empty;

    // ---- User profile (§31) ----
    [HttpGet("profile/{userId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetProfile(Guid userId, CancellationToken ct = default)
    {
        if (RequireSelfOrAdmin(userId) is { } denied) return denied;
        var profile = await _svc.GetProfileAsync(userId);
        return profile is null ? NotFound() : Ok(profile);
    }

    // ---- Watchlists (§14, §31) ----
    [HttpGet("watchlists/{userId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetWatchlists(Guid userId)
    {
        if (RequireSelfOrAdmin(userId) is { } denied) return denied;
        return Ok(await _svc.GetWatchlistsAsync(userId));
    }

    [HttpPost("watchlists")]
    [Authorize]
    public async Task<ActionResult<WatchlistDto>> AddWatchlist([FromBody] WatchlistDto dto)
    {
        dto.UserId = CurrentId; // session wins over the body
        return Ok(await _svc.AddWatchlistAsync(dto));
    }

    [HttpDelete("watchlists/{id:guid}")]
    [Authorize]
    public async Task<ActionResult<bool>> RemoveWatchlist(Guid id)
    {
        // Ownership check happens in the service: it matches on (id, userId).
        return Ok(await _svc.RemoveWatchlistAsync(id, CurrentId));
    }

    // ---- Alerts (§14) ----
    [HttpGet("alerts/{userId:guid}")]
    [Authorize]
    public async Task<IActionResult> GetAlerts(Guid userId)
    {
        if (RequireSelfOrAdmin(userId) is { } denied) return denied;
        return Ok(await _svc.GetAlertsAsync(userId));
    }

    [HttpPost("alerts")]
    [Authorize]
    public async Task<ActionResult<AlertDto>> CreateAlert([FromBody] AlertDto dto)
    {
        dto.UserId = CurrentId;
        return Ok(await _svc.CreateAlertAsync(dto));
    }

    // ---- Reviews (§30) ----
    [HttpGet("reviews")]
    public async Task<ActionResult<List<ReviewDto>>> GetReviews([FromQuery] Guid? modelId, [FromQuery] int pageSize = 20)
        => Ok(await _svc.GetReviewsAsync(modelId, pageSize));

    [HttpPost("reviews")]
    [Authorize]
    public async Task<ActionResult<ReviewDto>> CreateReview([FromBody] ReviewDto dto)
    {
        dto.UserId = CurrentId; // reviews are attributable — no anonymous posting
        return Ok(await _svc.CreateReviewAsync(dto));
    }

    // ---- Community Benchmarks (§22) ----
    [HttpGet("benchmarks")]
    public async Task<ActionResult<List<CommunityBenchmarkDto>>> GetBenchmarks([FromQuery] int pageSize = 20)
        => Ok(await _svc.GetBenchmarksAsync(pageSize));

    [HttpPost("benchmarks")]
    [Authorize]
    public async Task<ActionResult<CommunityBenchmarkDto>> SubmitBenchmark([FromBody] CommunityBenchmarkDto dto)
    {
        // Submissions enter the moderation queue; client-sent approval is ignored.
        dto.IsApproved = false;
        return Ok(await _svc.SubmitBenchmarkAsync(dto));
    }

    // ---- Forum (§29) ----
    [HttpGet("forum/categories")]
    public async Task<ActionResult<List<ForumCategoryDto>>> GetForumCategories()
        => Ok(await _svc.GetForumCategoriesAsync());
}
