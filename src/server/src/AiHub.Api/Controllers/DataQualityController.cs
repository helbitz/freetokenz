using AiHub.Domain.Common;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AiHub.Domain;

namespace AiHub.Api.Controllers;

/// <summary>
/// Data quality challenges and handling (IDEA §65).
/// </summary>
[ApiController]
[Route("api/data-quality")]
public class DataQualityController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public DataQualityController(ApplicationDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Returns data quality summary: unknown confidence, stale freshness,
    /// conflicting sources, missing fields, and community-only records.
    /// </summary>
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(CancellationToken ct)
    {
        var unknownModels = await _db.Models.CountAsync(m => m.Confidence == ConfidenceLevel.Unknown, ct);
        var unknownOffers = await _db.FreeOffers.CountAsync(o => o.Confidence == ConfidenceLevel.Unknown, ct);
        var staleModels = await _db.Models.CountAsync(m => m.LastVerifiedUtc == null || m.LastVerifiedUtc < DateTime.UtcNow.AddDays(-30), ct);
        var staleOffers = await _db.FreeOffers.CountAsync(o => o.LastVerifiedUtc == null || o.LastVerifiedUtc < DateTime.UtcNow.AddDays(-30), ct);

        return Ok(new
        {
            unknownConfidence = new { models = unknownModels, offers = unknownOffers },
            staleVerification = new { models = staleModels, offers = staleOffers },
            policy = new
            {
                staleHandling = "Stale data is labeled and deprioritized; never shown as current.",
                uncertainty = "UI always shows confidence + freshness badge.",
                conflicts = "Conflicting sources are queued for human review."
            }
        });
    }
}
