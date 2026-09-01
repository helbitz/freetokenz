using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

public class HardwareService
{
    private readonly ApplicationDbContext _db;
    public HardwareService(ApplicationDbContext db) => _db = db;

    public async Task<List<HardwareSummaryDto>> BestUnder500Async()
    {
        return await _db.Hardware.AsNoTracking()
            .Where(h => h.ApproxPriceUsd <= 500m)
            .OrderBy(h => h.ApproxPriceUsd)
            .Select(h => new HardwareSummaryDto
            {
                Id = h.Id, Slug = h.Slug, Name = h.Name, Manufacturer = h.Manufacturer,
                Kind = h.Kind, VramGb = h.VramGb, MemoryBandwidthGbps = h.MemoryBandwidthGbps,
                Architecture = h.Architecture, SupportsFp16 = h.SupportsFp16, SupportsBf16 = h.SupportsBf16,
                SupportsTensor = h.SupportsTensor, ApproxPriceUsd = h.ApproxPriceUsd,
                PriceVerifiedUtc = h.PriceVerifiedUtc, Confidence = h.Confidence.ToString(),
                Provenance = new ProvenanceDto { Confidence = h.Confidence.ToString(), LastVerifiedUtc = h.PriceVerifiedUtc }
            })
            .ToListAsync();
    }

    public async Task<HardwareDetailDto?> GetBySlugAsync(string slug)
    {
        var h = await _db.Hardware.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug);
        if (h is null) return null;
        return new HardwareDetailDto
        {
            Id = h.Id, Slug = h.Slug, Name = h.Name, Manufacturer = h.Manufacturer,
            Kind = h.Kind, VramGb = h.VramGb, MemoryBandwidthGbps = h.MemoryBandwidthGbps,
            Architecture = h.Architecture, SupportsFp16 = h.SupportsFp16, SupportsBf16 = h.SupportsBf16,
            SupportsTensor = h.SupportsTensor, TypicalPowerW = h.TypicalPowerW,
            MultiGpuNotes = h.MultiGpuNotes, ApproxPriceUsd = h.ApproxPriceUsd,
            PriceVerifiedUtc = h.PriceVerifiedUtc, Confidence = h.Confidence.ToString(),
            Provenance = new ProvenanceDto { Confidence = h.Confidence.ToString(), LastVerifiedUtc = h.PriceVerifiedUtc }
        };
    }

    public async Task<List<HardwareSummaryDto>> ListAllAsync()
    {
        return await _db.Hardware.AsNoTracking()
            .OrderBy(h => h.Name)
            .Select(h => new HardwareSummaryDto
            {
                Id = h.Id, Slug = h.Slug, Name = h.Name, Manufacturer = h.Manufacturer,
                Kind = h.Kind, VramGb = h.VramGb, Architecture = h.Architecture,
                ApproxPriceUsd = h.ApproxPriceUsd, Confidence = h.Confidence.ToString()
            })
            .ToListAsync();
    }
}