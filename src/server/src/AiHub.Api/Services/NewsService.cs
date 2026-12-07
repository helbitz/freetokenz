using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// News queries (IDEA §26): listing with category filters, detail by slug, latest articles for homepage.
/// </summary>
public class NewsService
{
    private readonly ApplicationDbContext _db;

    public NewsService(ApplicationDbContext db) => _db = db;

    public async Task<List<NewsSummaryDto>> ListAsync(string? category, int page = 1, int pageSize = 20)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = _db.NewsArticles.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(n => n.Category == category);

        return await query
            .OrderByDescending(n => n.PublishedDate)
            .ThenByDescending(n => n.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NewsSummaryDto
            {
                Id = n.Id, Slug = n.Slug, Title = n.Title, Summary = n.Summary,
                Category = n.Category, WhyUsersCare = n.WhyUsersCare,
                WhoIsAffected = n.WhoIsAffected, TechnicalDetails = n.TechnicalDetails,
                PublishedDate = n.PublishedDate,
                MetaDescription = n.MetaDescription,
                Confidence = n.Confidence.ToString(),
                Provenance = new ProvenanceDto { Confidence = n.Confidence.ToString(), LastVerifiedUtc = n.PublishedDate != null ? n.PublishedDate.Value.ToDateTime(TimeOnly.MinValue) : null }
            })
            .ToListAsync();
    }

    public async Task<NewsDetailDto?> GetBySlugAsync(string slug)
    {
        var n = await _db.NewsArticles.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug);
        if (n is null) return null;
        return new NewsDetailDto
        {
            Id = n.Id, Slug = n.Slug, Title = n.Title, Summary = n.Summary,
            ContentMarkdown = n.ContentMarkdown, Category = n.Category,
            WhyUsersCare = n.WhyUsersCare, WhoIsAffected = n.WhoIsAffected,
            TechnicalDetails = n.TechnicalDetails, PublishedDate = n.PublishedDate,
            MetaDescription = n.MetaDescription, Confidence = n.Confidence.ToString(),
            Provenance = new ProvenanceDto { Confidence = n.Confidence.ToString(), LastVerifiedUtc = n.PublishedDate != null ? n.PublishedDate.Value.ToDateTime(TimeOnly.MinValue) : null }
        };
    }

    public async Task<List<NewsSummaryDto>> LatestAsync(int count = 3)
    {
        return await _db.NewsArticles.AsNoTracking()
            .OrderByDescending(n => n.PublishedDate)
            .ThenByDescending(n => n.CreatedAtUtc)
            .Take(count)
            .Select(n => new NewsSummaryDto
            {
                Id = n.Id, Slug = n.Slug, Title = n.Title, Summary = n.Summary,
                Category = n.Category,
                PublishedDate = n.PublishedDate,
                Confidence = n.Confidence.ToString(),
                Provenance = new ProvenanceDto { Confidence = n.Confidence.ToString(), LastVerifiedUtc = n.PublishedDate != null ? n.PublishedDate.Value.ToDateTime(TimeOnly.MinValue) : null }
            })
            .ToListAsync();
    }
}