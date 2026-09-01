using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

public class RuntimeService
{
    private readonly ApplicationDbContext _db;
    public RuntimeService(ApplicationDbContext db) => _db = db;

    public async Task<List<RuntimeSummaryDto>> ListAllAsync()
    {
        return await _db.Runtimes.AsNoTracking()
            .OrderBy(r => r.Name)
            .Select(r => new RuntimeSummaryDto
            {
                Id = r.Id, Slug = r.Slug, Name = r.Name, Description = r.Description,
                SupportsWindows = r.SupportsWindows, SupportsLinux = r.SupportsLinux,
                SupportsMacos = r.SupportsAppleSilicon, SupportsNvidia = r.SupportsNvidia,
                SupportsAmd = r.SupportsAmd, SupportsIntel = r.SupportsIntel,
                SupportsAppleSilicon = r.SupportsAppleSilicon, MultiGpu = r.MultiGpu,
                ToolCalling = r.ToolCalling, InstallationDifficulty = r.InstallationDifficulty,
                GitHubUrl = r.GitHubUrl, DocsUrl = r.DocsUrl, Confidence = r.Confidence.ToString(),
                Provenance = new ProvenanceDto { Confidence = r.Confidence.ToString(), LastVerifiedUtc = r.CreatedAtUtc }
            })
            .ToListAsync();
    }

    public async Task<RuntimeDetailDto?> GetBySlugAsync(string slug)
    {
        var r = await _db.Runtimes.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug);
        if (r is null) return null;
        return new RuntimeDetailDto
        {
            Id = r.Id, Slug = r.Slug, Name = r.Name, Description = r.Description,
            SupportsWindows = r.SupportsWindows, SupportsLinux = r.SupportsLinux,
            SupportsMacos = r.SupportsAppleSilicon, SupportsNvidia = r.SupportsNvidia,
            SupportsAmd = r.SupportsAmd, SupportsIntel = r.SupportsIntel,
            SupportsAppleSilicon = r.SupportsAppleSilicon, MultiGpu = r.MultiGpu,
            ToolCalling = r.ToolCalling, InstallationDifficulty = r.InstallationDifficulty,
            GitHubUrl = r.GitHubUrl, DocsUrl = r.DocsUrl, Confidence = r.Confidence.ToString(),
            Provenance = new ProvenanceDto { Confidence = r.Confidence.ToString(), LastVerifiedUtc = r.CreatedAtUtc }
        };
    }
}