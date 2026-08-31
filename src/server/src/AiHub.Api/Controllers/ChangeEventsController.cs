using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/changes")]
[Tags("Free Tier Changes")]
public class ChangeEventsController : ControllerBase
{
    private readonly ChangeEventService _changes;

    public ChangeEventsController(ChangeEventService changes) => _changes = changes;

    /// <summary>Public free-tier change feed (IDEA §13).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<ChangeEventDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<ChangeEventDto>>>> List(
        [FromQuery] string? window,   // 24h | 7d | 30d
        [FromQuery] string? provider,
        [FromQuery] string? model,
        [FromQuery] string? direction, // increase | decrease
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var filter = new ChangeEventFilter
        {
            Window = window, Provider = provider, Model = model,
            Direction = direction, Page = page, PageSize = pageSize
        };
        var result = await _changes.ListAsync(filter);
        return Ok(ApiResponse<PagedResult<ChangeEventDto>>.Ok(result,
            pagination: new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = result.Total }));
    }

    /// <summary>Single change event detail with source link.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ChangeEventDetailDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ChangeEventDetailDto>), 404)]
    public async Task<ActionResult<ApiResponse<ChangeEventDetailDto>>> GetById(Guid id)
    {
        var dto = await _changes.GetByIdAsync(id);
        if (dto is null) return Ok(ApiResponse<ChangeEventDetailDto>.Fail("NOT_FOUND", "Change event not found", 404));
        return Ok(ApiResponse<ChangeEventDetailDto>.Ok(dto));
    }
}
