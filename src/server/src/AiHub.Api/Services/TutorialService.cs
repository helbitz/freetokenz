using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Tutorial queries (IDEA §27): listing with difficulty filter, detail by slug.
/// </summary>
public class TutorialService
{
    private readonly ApplicationDbContext _db;

    public TutorialService(ApplicationDbContext db) => _db = db;

    public async Task<List<TutorialSummaryDto>> ListAsync(string? difficulty, int page = 1, int pageSize = 20)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = _db.Tutorials.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(difficulty))
            query = query.Where(t => t.Difficulty == difficulty);

        return await query
            .OrderByDescending(t => t.LastTested)
            .ThenByDescending(t => t.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TutorialSummaryDto
            {
                Id = t.Id, Slug = t.Slug, Title = t.Title, Summary = t.Summary,
                Difficulty = t.Difficulty, EstimatedTime = t.EstimatedTime,
                RequiredHardware = t.RequiredHardware, OperatingSystem = t.OperatingSystem,
                ModelsTested = t.ModelsTested,
                LastTested = t.LastTested,
                Confidence = t.Confidence.ToString(),
                Provenance = new ProvenanceDto { Confidence = t.Confidence.ToString(), LastVerifiedUtc = t.LastTested != null ? t.LastTested.Value.ToDateTime(TimeOnly.MinValue) : null }
            })
            .ToListAsync();
    }

    public async Task<TutorialDetailDto?> GetBySlugAsync(string slug)
    {
        var t = await _db.Tutorials.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug);
        if (t is null) return null;
        return new TutorialDetailDto
        {
            Id = t.Id, Slug = t.Slug, Title = t.Title, Summary = t.Summary,
            ContentMarkdown = t.ContentMarkdown, Difficulty = t.Difficulty,
            EstimatedTime = t.EstimatedTime, RequiredHardware = t.RequiredHardware,
            OperatingSystem = t.OperatingSystem, SoftwareVersions = t.SoftwareVersions,
            ModelsTested = t.ModelsTested, LastTested = t.LastTested,
            Version = t.Version, Confidence = t.Confidence.ToString(),
            Provenance = new ProvenanceDto { Confidence = t.Confidence.ToString(), LastVerifiedUtc = t.LastTested != null ? t.LastTested.Value.ToDateTime(TimeOnly.MinValue) : null }
        };
    }
}