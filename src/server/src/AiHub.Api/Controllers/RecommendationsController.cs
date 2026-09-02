using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>Recommendation engine / "Find My AI" wizard (IDEA §25).</summary>
[ApiController]
[Route("api/recommendations")]
public class RecommendationsController : ControllerBase
{
    private readonly RecommendationService _svc;

    public RecommendationsController(RecommendationService svc) => _svc = svc;

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<List<RecommendationDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<RecommendationDto>>>> Recommend([FromBody] RecommendationRequest request)
    {
        var results = await _svc.RecommendAsync(request);
        return Ok(ApiResponse<List<RecommendationDto>>.Ok(results));
    }
}