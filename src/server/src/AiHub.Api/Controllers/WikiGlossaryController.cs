using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>Wiki glossary endpoints (IDEA §28): listing, detail, search.</summary>
[ApiController]
[Route("api/wiki")]
[Tags("Wiki")]
public class WikiGlossaryController : ControllerBase
{
    private readonly WikiGlossaryService _wiki;
    public WikiGlossaryController(WikiGlossaryService wiki) => _wiki = wiki;

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<WikiGlossaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<WikiGlossaryDto>>>> List(
        [FromQuery] int pageSize = 50)
    {
        var items = await _wiki.GetAllAsync(pageSize);
        return Ok(ApiResponse<List<WikiGlossaryDto>>.Ok(items));
    }

    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<WikiGlossaryDto>), 200)]
    public async Task<ActionResult<ApiResponse<WikiGlossaryDto>>> Detail(string slug)
    {
        var dto = await _wiki.GetBySlugAsync(slug);
        if (dto is null) return NotFound(ApiResponse<WikiGlossaryDto>.Fail("NOT_FOUND", "Not found", 404));
        return Ok(ApiResponse<WikiGlossaryDto>.Ok(dto));
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(ApiResponse<List<WikiEntryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<WikiEntryDto>>>> Search(
        [FromQuery] string q,
        [FromQuery] int pageSize = 20)
    {
        var items = await _wiki.SearchAsync(q, pageSize);
        return Ok(ApiResponse<List<WikiEntryDto>>.Ok(items));
    }
}