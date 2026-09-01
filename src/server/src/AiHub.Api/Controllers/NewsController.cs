using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>News endpoints (IDEA §26): listing, category filter, detail by slug.</summary>
[ApiController]
[Route("api/news")]
[Tags("News")]
public class NewsController : ControllerBase
{
    private readonly NewsService _news;
    public NewsController(NewsService news) => _news = news;

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<NewsSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<NewsSummaryDto>>>> List(
        [FromQuery] string? category = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var items = await _news.ListAsync(category, page, pageSize);
        return Ok(ApiResponse<List<NewsSummaryDto>>.Ok(items));
    }

    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<NewsDetailDto>), 200)]
    public async Task<ActionResult<ApiResponse<NewsDetailDto>>> Detail(string slug)
    {
        var dto = await _news.GetBySlugAsync(slug);
        if (dto is null) return NotFound(ApiResponse<NewsDetailDto>.Fail("NOT_FOUND", "Not found", 404));
        return Ok(ApiResponse<NewsDetailDto>.Ok(dto));
    }
}