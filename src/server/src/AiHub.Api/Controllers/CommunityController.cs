using AiHub.Api.Services;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>Community & accounts endpoints (IDEA §31–§32, §30, §22, §29).</summary>
[ApiController]
[Route("api/[controller]")]
public class CommunityController : ControllerBase
{
    private readonly CommunityService _svc;

    public CommunityController(CommunityService svc) => _svc = svc;

    // ---- User profile (§31) ----
    [HttpGet("profile/{userId:guid}")]
    public async Task<ActionResult<UserProfileDto>> GetProfile(Guid userId)
    {
        var profile = await _svc.GetProfileAsync(userId);
        return profile is null ? NotFound() : Ok(profile);
    }

    // ---- Watchlists (§14, §31) ----
    [HttpGet("watchlists/{userId:guid}")]
    public async Task<ActionResult<List<WatchlistDto>>> GetWatchlists(Guid userId)
        => Ok(await _svc.GetWatchlistsAsync(userId));

    [HttpPost("watchlists")]
    public async Task<ActionResult<WatchlistDto>> AddWatchlist([FromBody] WatchlistDto dto)
        => Ok(await _svc.AddWatchlistAsync(dto));

    [HttpDelete("watchlists/{id:guid}/{userId:guid}")]
    public async Task<ActionResult<bool>> RemoveWatchlist(Guid id, Guid userId)
        => Ok(await _svc.RemoveWatchlistAsync(id, userId));

    // ---- Alerts (§14) ----
    [HttpGet("alerts/{userId:guid}")]
    public async Task<ActionResult<List<AlertDto>>> GetAlerts(Guid userId)
        => Ok(await _svc.GetAlertsAsync(userId));

    [HttpPost("alerts")]
    public async Task<ActionResult<AlertDto>> CreateAlert([FromBody] AlertDto dto)
        => Ok(await _svc.CreateAlertAsync(dto));

    // ---- Reviews (§30) ----
    [HttpGet("reviews")]
    public async Task<ActionResult<List<ReviewDto>>> GetReviews([FromQuery] Guid? modelId, [FromQuery] int pageSize = 20)
        => Ok(await _svc.GetReviewsAsync(modelId, pageSize));

    [HttpPost("reviews")]
    public async Task<ActionResult<ReviewDto>> CreateReview([FromBody] ReviewDto dto)
        => Ok(await _svc.CreateReviewAsync(dto));

    // ---- Community Benchmarks (§22) ----
    [HttpGet("benchmarks")]
    public async Task<ActionResult<List<CommunityBenchmarkDto>>> GetBenchmarks([FromQuery] int pageSize = 20)
        => Ok(await _svc.GetBenchmarksAsync(pageSize));

    [HttpPost("benchmarks")]
    public async Task<ActionResult<CommunityBenchmarkDto>> SubmitBenchmark([FromBody] CommunityBenchmarkDto dto)
        => Ok(await _svc.SubmitBenchmarkAsync(dto));

    // ---- Forum (§29) ----
    [HttpGet("forum/categories")]
    public async Task<ActionResult<List<ForumCategoryDto>>> GetForumCategories()
        => Ok(await _svc.GetForumCategoriesAsync());
}