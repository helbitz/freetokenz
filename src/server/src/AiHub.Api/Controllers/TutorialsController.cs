using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>Tutorial endpoints (IDEA §27): listing, difficulty filter, detail by slug.</summary>
[ApiController]
[Route("api/tutorials")]
[Tags("Tutorials")]
public class TutorialsController : ControllerBase
{
    private readonly TutorialService _tutorials;
    public TutorialsController(TutorialService tutorials) => _tutorials = tutorials;

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<TutorialSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<TutorialSummaryDto>>>> List(
        [FromQuery] string? difficulty = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var items = await _tutorials.ListAsync(difficulty, page, pageSize);
        return Ok(ApiResponse<List<TutorialSummaryDto>>.Ok(items));
    }

    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<TutorialDetailDto>), 200)]
    public async Task<ActionResult<ApiResponse<TutorialDetailDto>>> Detail(string slug)
    {
        var dto = await _tutorials.GetBySlugAsync(slug);
        if (dto is null) return NotFound(ApiResponse<TutorialDetailDto>.Fail("NOT_FOUND", "Not found", 404));
        return Ok(ApiResponse<TutorialDetailDto>.Ok(dto));
    }
}