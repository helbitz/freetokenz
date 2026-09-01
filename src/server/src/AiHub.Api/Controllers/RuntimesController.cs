using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/runtimes")]
[Tags("Runtimes")]
public class RuntimesController : ControllerBase
{
    private readonly RuntimeService _runtimes;

    public RuntimesController(RuntimeService runtimes) => _runtimes = runtimes;

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<RuntimeSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<RuntimeSummaryDto>>>> ListAll()
    {
        var result = await _runtimes.ListAllAsync();
        return Ok(ApiResponse<List<RuntimeSummaryDto>>.Ok(result));
    }

    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<RuntimeDetailDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<RuntimeDetailDto>), 404)]
    public async Task<ActionResult<ApiResponse<RuntimeDetailDto>>> GetBySlug(string slug)
    {
        var dto = await _runtimes.GetBySlugAsync(slug);
        if (dto is null) return Ok(ApiResponse<RuntimeDetailDto>.Fail("NOT_FOUND", "Runtime not found", 404));
        return Ok(ApiResponse<RuntimeDetailDto>.Ok(dto));
    }
}