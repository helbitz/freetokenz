using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/home")]
[Tags("Homepage")]
public class HomeController : ControllerBase
{
    private readonly HomeSnapshotService _home;
    public HomeController(HomeSnapshotService home) => _home = home;

    /// <summary>Homepage data: live snapshot numbers, featured free offers,
    /// recent changes, popular models, and a local-AI spotlight model.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<HomeDto>), 200)]
    public async Task<ActionResult<ApiResponse<HomeDto>>> Get()
    {
        var data = await _home.GetHomeDataAsync();
        return ApiResponse<HomeDto>.Ok(data);
    }
}