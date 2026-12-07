using AiHub.Api;
using AiHub.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Controllers;

/// <summary>
/// Community moderation reports (IDEA §64).
/// </summary>
[ApiController]
[Route("api/reports")]
public class ReportsController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ReportsController(ApplicationDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Submit a report against content (model/provider/offer/review/forum post).
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> SubmitReport([FromBody] SubmitReportRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.EntityType) || string.IsNullOrWhiteSpace(request.Reason))
        {
            return BadRequest(new { error = "EntityType and Reason are required." });
        }

        var report = new AiHub.Domain.Entities.Report
        {
            EntityType = request.EntityType,
            EntityId = request.EntityId,
            Reason = request.Reason,
            Details = request.Details,
            CreatedAtUtc = DateTime.UtcNow
        };

        _db.Reports.Add(report);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetReport), new { id = report.Id }, report);
    }

    /// <summary>
    /// Get a report by id (admin use).
    /// </summary>
    [HttpGet("{id:guid}")]
    [Authorize(Roles = CurrentUser.AdminRole)]
    public async Task<IActionResult> GetReport(Guid id, CancellationToken ct)
    {
        var report = await _db.Reports.FindAsync(new object[] { id }, ct);
        if (report == null) return NotFound();
        return Ok(report);
    }

    /// <summary>
    /// List reports (admin use).
    /// </summary>
    [HttpGet]
    [Authorize(Roles = CurrentUser.AdminRole)]
    public async Task<IActionResult> ListReports([FromQuery] string? status, CancellationToken ct)
    {
        var query = _db.Reports.AsQueryable();
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status);

        var reports = await query.OrderByDescending(r => r.CreatedAtUtc).ToListAsync(ct);
        return Ok(reports);
    }

    /// <summary>
    /// Update report status (admin use).
    /// </summary>
    [HttpPatch("{id:guid}")]
    [Authorize(Roles = CurrentUser.AdminRole)]
    public async Task<IActionResult> UpdateReport(Guid id, [FromBody] UpdateReportRequest request, CancellationToken ct)
    {
        var report = await _db.Reports.FindAsync(new object[] { id }, ct);
        if (report == null) return NotFound();

        report.Status = request.Status ?? report.Status;
        report.ResolutionNote = request.ResolutionNote ?? report.ResolutionNote;
        report.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}

public record SubmitReportRequest(string EntityType, Guid? EntityId, string Reason, string? Details);
public record UpdateReportRequest(string? Status, string? ResolutionNote);
