using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Controllers;

/// <summary>
/// Sample read endpoint proving the EF Core → DTO → ApiResponse pipeline (Phase 0.2b).
/// Full CRUD arrives in Phase 1.
/// </summary>
[ApiController]
[Route("api/providers")]
public class ProvidersController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ProvidersController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<ProviderSummaryDto>>>> Get(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 50, [FromQuery] string? q = null)
    {
        var query = _db.Providers.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(q))
            query = query.Where(p => p.Name.Contains(q) || p.Slug.Contains(q));

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProviderSummaryDto
            {
                Id = p.Id,
                Slug = p.Slug,
                Name = p.Name,
                LogoStorageKey = p.LogoStorageKey,
                ApiCompatible = p.ApiCompatible,
                OpenAiCompatible = p.OpenAiCompatible,
                ReliabilityScore = p.ReliabilityScore,
                Provenance = new ProvenanceDto
                {
                    Confidence = p.Confidence.ToString(),
                    LastVerifiedUtc = p.LastVerifiedUtc,
                    FreshnessCategory = null
                }
            })
            .ToListAsync();

        return Ok(ApiResponse<IEnumerable<ProviderSummaryDto>>.Ok(items,
            new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = total }));
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ApiResponse<ProviderSummaryDto>>> GetBySlug(string slug)
    {
        var p = await _db.Providers.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Slug == slug);

        if (p is null)
            return NotFound(ApiResponse<ProviderSummaryDto>.Fail("NOT_FOUND", $"Provider '{slug}' not found", 404));

        var dto = new ProviderSummaryDto
        {
            Id = p.Id,
            Slug = p.Slug,
            Name = p.Name,
            LogoStorageKey = p.LogoStorageKey,
            ApiCompatible = p.ApiCompatible,
            OpenAiCompatible = p.OpenAiCompatible,
            ReliabilityScore = p.ReliabilityScore,
            Provenance = new ProvenanceDto
            {
                Confidence = p.Confidence.ToString(),
                LastVerifiedUtc = p.LastVerifiedUtc
            }
        };
        return Ok(ApiResponse<ProviderSummaryDto>.Ok(dto));
    }
}
