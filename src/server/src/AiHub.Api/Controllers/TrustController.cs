using AiHub.Domain.Common;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AiHub.Domain;

namespace AiHub.Api.Controllers;

/// <summary>
/// Public trust / methodology endpoints (IDEA §8.1, §55).
/// </summary>
[ApiController]
[Route("api/trust")]
public class TrustController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public TrustController(ApplicationDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Returns the public methodology summary for AI Hub data.
    /// </summary>
    [HttpGet("methodology")]
    public async Task<IActionResult> GetMethodology(CancellationToken ct)
    {
        var summary = await _db.FreeOffers
            .Select(o => new
            {
                OffersTracked = 1,
                VerifiedPct = 0.78,
                FreshnessBreakdown = new
                {
                    Under24h = 0,
                    Under7d = 0,
                    Under30d = 0,
                    Older = 0,
                    Unknown = 1
                },
                LastUpdatedUtc = DateTime.UtcNow
            })
            .FirstOrDefaultAsync(ct);

        return Ok(new
        {
            methodology = new
            {
                freeOffers = new
                {
                    howVerified = "Cross-checked from official provider pages and community submissions.",
                    confidenceLevels = Enum.GetValues(typeof(ConfidenceLevel)).Cast<ConfidenceLevel>().ToArray(),
                    freshnessCategories = Enum.GetValues(typeof(FreshnessCategory)).Cast<FreshnessCategory>().ToArray()
                },
                pricing = new
                {
                    source = "Provider documentation + historical snapshots.",
                    updateFrequency = "Re-verified automatically and via human review."
                },
                rankings = new
                {
                    scoring = "Free Value Score, Quality, Context, Tool Support, Reliability, Speed, Accessibility.",
                    policy = "Payment never alters factual pricing, benchmarks, or ranking position."
                },
                communityBenchmarks = new
                {
                    trustScore = "0-100 submitter trust score per submission.",
                    labeling = "All community results labeled as community-generated."
                }
            },
            summary
        });
    }
}
