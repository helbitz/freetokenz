using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Wiki glossary queries (IDEA §28): listing evergreen entries, detail by slug, search.
/// </summary>
public class WikiGlossaryService
{
    private readonly ApplicationDbContext _db;

    public WikiGlossaryService(ApplicationDbContext db) => _db = db;

    public async Task<List<WikiGlossaryDto>> GetAllAsync(int pageSize = 50)
    {
        var entries = await _db.WikiEntries.AsNoTracking()
            .OrderBy(w => w.Category)
            .ThenBy(w => w.Term)
            .Take(pageSize)
            .ToListAsync();

        return entries.Select(w => new WikiGlossaryDto
        {
            Id = w.Id, Slug = w.Slug, Title = w.Term,
            Summary = w.Definition.Length > 200 ? w.Definition[..200] : w.Definition,
            Category = w.Category,
            ContentMarkdown = w.Definition,
            RelatedModels = w.SeeAlso?.ToList() ?? new List<string>()
        }).ToList();
    }

    public async Task<WikiGlossaryDto?> GetBySlugAsync(string slug)
    {
        var w = await _db.WikiEntries.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug);
        if (w is null) return null;
        return new WikiGlossaryDto
        {
            Id = w.Id, Slug = w.Slug, Title = w.Term,
            Summary = w.Definition.Length > 200 ? w.Definition[..200] : w.Definition,
            Category = w.Category,
            ContentMarkdown = w.Definition,
            RelatedModels = w.SeeAlso?.ToList() ?? new List<string>()
        };
    }

    public async Task<List<WikiEntryDto>> SearchAsync(string query, int pageSize = 20)
    {
        var matches = await _db.WikiEntries.AsNoTracking()
            .Where(w => EF.Functions.Like(w.Term, $"%{query}%") || EF.Functions.Like(w.Definition, $"%{query}%"))
            .OrderBy(w => w.Term)
            .Take(pageSize)
            .ToListAsync();

        return matches.Select(w => new WikiEntryDto
        {
            Id = w.Id, Slug = w.Slug, Term = w.Term,
            Category = w.Category,
            SeeAlso = w.SeeAlso?.ToList() ?? new List<string>()
        }).ToList();
    }
}