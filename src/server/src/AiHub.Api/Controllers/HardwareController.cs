using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/hardware")]
[Tags("Hardware")]
public class HardwareController : ControllerBase
{
    private readonly HardwareService _hardware;

    public HardwareController(HardwareService hardware) => _hardware = hardware;

    [HttpGet("best-under-500")]
    [ProducesResponseType(typeof(ApiResponse<List<HardwareSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<HardwareSummaryDto>>>> BestUnder500()
    {
        var result = await _hardware.BestUnder500Async();
        return Ok(ApiResponse<List<HardwareSummaryDto>>.Ok(result));
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<HardwareSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<HardwareSummaryDto>>>> ListAll()
    {
        var result = await _hardware.ListAllAsync();
        return Ok(ApiResponse<List<HardwareSummaryDto>>.Ok(result));
    }

    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<HardwareDetailDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<HardwareDetailDto>), 404)]
    public async Task<ActionResult<ApiResponse<HardwareDetailDto>>> GetBySlug(string slug)
    {
        var dto = await _hardware.GetBySlugAsync(slug);
        if (dto is null) return Ok(ApiResponse<HardwareDetailDto>.Fail("NOT_FOUND", "Hardware not found", 404));
        return Ok(ApiResponse<HardwareDetailDto>.Ok(dto));
    }
}