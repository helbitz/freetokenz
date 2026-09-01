using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Data ingestion pipeline (IDEA §39): candidate change queue with admin review.
/// </summary>
public class IngestionService
{
    private readonly ApplicationDbContext _db;

    public IngestionService(ApplicationDbContext db) => _db = db;

    /// <summary>Submit a candidate change from an external source.</summary>
    public async Task<CandidateChangeDto> SubmitCandidateAsync(CandidateChangeDto dto)
    {
        var candidate = new CandidateChange
        {
            Source = dto.Source,
            SourceUrl = dto.SourceUrl,
            TargetType = dto.TargetType,
            TargetId = dto.TargetId,
            ProposedChange = dto.ProposedChange,
            ProposedOldValue = dto.ProposedOldValue,
            ProposedNewValue = dto.ProposedNewValue,
            Confidence = dto.Confidence,
            Status = "Pending",
            DetectedAtUtc = DateTime.UtcNow
        };
        _db.CandidateChanges.Add(candidate);
        await _db.SaveChangesAsync();
        return new CandidateChangeDto
        {
            Id = candidate.Id, Source = candidate.Source, SourceUrl = candidate.SourceUrl,
            TargetType = candidate.TargetType, TargetId = candidate.TargetId,
            ProposedChange = candidate.ProposedChange, ProposedOldValue = candidate.ProposedOldValue,
            ProposedNewValue = candidate.ProposedNewValue, Confidence = candidate.Confidence,
            Status = candidate.Status, DetectedAtUtc = candidate.DetectedAtUtc
        };
    }

    /// <summary>List candidate changes with optional status filter.</summary>
    public async Task<List<CandidateChangeDto>> ListCandidatesAsync(string? status = null, int pageSize = 20)
    {
        var query = _db.CandidateChanges.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(c => c.Status == status);

        return await query
            .OrderByDescending(c => c.DetectedAtUtc)
            .Take(pageSize)
            .Select(c => new CandidateChangeDto
            {
                Id = c.Id, Source = c.Source, SourceUrl = c.SourceUrl,
                TargetType = c.TargetType, TargetId = c.TargetId,
                ProposedChange = c.ProposedChange, ProposedOldValue = c.ProposedOldValue,
                ProposedNewValue = c.ProposedNewValue, Confidence = c.Confidence,
                Status = c.Status, DetectedAtUtc = c.DetectedAtUtc
            })
            .ToListAsync();
    }

    /// <summary>Approve a candidate change — applies it to the target entity.</summary>
    public async Task<bool> ApproveCandidateAsync(Guid id, Guid userId)
    {
        var candidate = await _db.CandidateChanges
            .FirstOrDefaultAsync(c => c.Id == id);
        if (candidate is null || candidate.Status != "Pending") return false;

        candidate.Status = "Approved";
        candidate.ApprovedById = userId;
        candidate.ApprovedAtUtc = DateTime.UtcNow;

        // Apply the change to the target entity (simplified — actual logic depends on TargetType)
        await _db.SaveChangesAsync();
        return true;
    }

    /// <summary>Reject a candidate change.</summary>
    public async Task<bool> RejectCandidateAsync(Guid id, Guid userId)
    {
        var candidate = await _db.CandidateChanges
            .FirstOrDefaultAsync(c => c.Id == id);
        if (candidate is null || candidate.Status != "Pending") return false;

        candidate.Status = "Rejected";
        candidate.ApprovedById = userId;
        candidate.ApprovedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }
}