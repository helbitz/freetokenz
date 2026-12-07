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
    private readonly IWebHostEnvironment _env;

    public HealthController(ApplicationDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<object>>> Get()
    {
        try
        {
            var canConnect = await _db.Database.CanConnectAsync();
            if (!canConnect)
                return StatusCode(StatusCodes.Status503ServiceUnavailable, ApiResponse<object>.Ok(new
                {
                    status = "db-unreachable",
                    timestamp = DateTime.UtcNow
                }));

            return Ok(ApiResponse<object>.Ok(new
            {
                status = "healthy",
                timestamp = DateTime.UtcNow
            }));
        }
        catch (Exception ex)
        {
            // Never leak raw exception text in a health payload outside Development.
            return StatusCode(StatusCodes.Status503ServiceUnavailable, ApiResponse<object>.Ok(new
            {
                status = "db-error",
                error = _env.IsDevelopment() ? ex.Message : "database error",
                timestamp = DateTime.UtcNow
            }));
        }
    }
}
