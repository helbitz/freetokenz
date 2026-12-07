using AiHub.Api;
using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Authorization;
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

    // ---- User Hardware Profiles (IDEA §32) ----
    // Session-keyed: the authenticated user id always wins over route/query ids.

    [HttpGet("profiles")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<List<UserHardwareProfileDto>>), 200)]
    public async Task<ActionResult<ApiResponse<List<UserHardwareProfileDto>>>> GetMyProfiles()
    {
        var result = await _hardware.GetUserProfilesAsync(User.UserId()!.Value);
        return Ok(ApiResponse<List<UserHardwareProfileDto>>.Ok(result));
    }

    [HttpGet("profiles/{userId:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<List<UserHardwareProfileDto>>), 200)]
    public async Task<IActionResult> GetUserProfiles(Guid userId)
    {
        if (User.UserId() != userId && !User.IsAdmin()) return Forbid();
        var result = await _hardware.GetUserProfilesAsync(userId);
        return Ok(ApiResponse<List<UserHardwareProfileDto>>.Ok(result));
    }

    [HttpPost("profiles")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<UserHardwareProfileDto>), 201)]
    public async Task<ActionResult<ApiResponse<UserHardwareProfileDto>>> AddProfile([FromBody] UserHardwareProfileDto dto)
    {
        var userId = User.UserId()!.Value;
        var result = await _hardware.AddUserProfileAsync(userId, dto);
        return CreatedAtAction(nameof(GetMyProfiles), null, ApiResponse<UserHardwareProfileDto>.Ok(result));
    }

    [HttpDelete("profiles/{id:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
    public async Task<ActionResult<ApiResponse<bool>>> RemoveProfile(Guid id)
    {
        // The service matches on (id, userId) — another user's row cannot be hit.
        var removed = await _hardware.RemoveUserProfileAsync(id, User.UserId()!.Value);
        return Ok(ApiResponse<bool>.Ok(removed));
    }
}
