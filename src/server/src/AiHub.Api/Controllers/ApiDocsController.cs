namespace AiHub.Api.Controllers;

using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

/// <summary>
/// Public API documentation helper endpoints (IDEA §51).
/// </summary>
[ApiController]
[Route("api/docs")]
[Tags("Public API")]
public class ApiDocsController : ControllerBase
{
    [HttpGet("public-api")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    public ActionResult<ApiResponse<object>> PublicApi()
    {
        var docs = new
        {
            name = "AI Hub Public API",
            version = "1.0.0",
            baseUrl = "/api/public",
            authentication = new
            {
                header = "X-Api-Key",
                howToGetKey = "/api/keys",
                note = "Include your API key in the X-Api-Key header for every request."
            },
            rateLimit = new
            {
                windowMinutes = 1,
                limit = 60
            },
            endpoints = new object[]
            {
                new { method = "GET", path = "/api/public/models", description = "List models with optional query filter." },
                new { method = "GET", path = "/api/public/providers", description = "List providers." },
                new { method = "GET", path = "/api/public/free-offers", description = "List free offers with provider/model/type filters." },
                new { method = "GET", path = "/api/public/pricing", description = "List pricing comparisons." },
                new { method = "GET", path = "/api/public/benchmarks", description = "List benchmark summaries." },
                new { method = "GET", path = "/api/public/changes", description = "List change events." }
            }
        };

        return Ok(ApiResponse<object>.Ok(docs));
    }
}
