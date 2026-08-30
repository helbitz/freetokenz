using AiHub.Domain;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Controllers;

/// <summary>
/// Health + liveness probe. Returns DB connectivity status (used by Docker healthchecks).
/// </summary>
[ApiController]
[Route("api/health")]
public class HealthController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public HealthController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<object>>> Get()
    {
        try
        {
            var canConnect = await _db.Database.CanConnectAsync();
            return Ok(ApiResponse<object>.Ok(new
            {
                status = canConnect ? "healthy" : "db-unreachable",
                timestamp = DateTime.UtcNow
            }));
        }
        catch (Exception ex)
        {
            return Ok(ApiResponse<object>.Ok(new
            {
                status = "db-error",
                error = ex.Message,
                timestamp = DateTime.UtcNow
            }));
        }
    }
}
