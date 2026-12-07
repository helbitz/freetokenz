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

    public virtual async Task<List<HardwareSummaryDto>> BestUnder500Async()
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

    // ---- User Hardware Profiles (IDEA §32) ----
    public async Task<List<UserHardwareProfileDto>> GetUserProfilesAsync(Guid userId)
    {
        return await _db.UserHardwareProfiles
            .AsNoTracking()
            .Where(h => h.UserId == userId)
            .Select(h => new UserHardwareProfileDto
            {
                Id = h.Id, UserId = h.UserId, Name = h.Name,
                PrimaryGpuHardwareId = h.PrimaryGpuHardwareId, GpuText = h.GpuText,
                VramGb = h.VramGb, RamGb = h.RamGb, CpuText = h.CpuText,
                OperatingSystem = h.OperatingSystem
            })
            .ToListAsync();
    }

    public async Task<UserHardwareProfileDto?> GetUserProfileAsync(Guid id, Guid userId)
    {
        var h = await _db.UserHardwareProfiles
            .FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
        if (h is null) return null;
        return new UserHardwareProfileDto
        {
            Id = h.Id, UserId = h.UserId, Name = h.Name,
            PrimaryGpuHardwareId = h.PrimaryGpuHardwareId, GpuText = h.GpuText,
            VramGb = h.VramGb, RamGb = h.RamGb, CpuText = h.CpuText,
            OperatingSystem = h.OperatingSystem
        };
    }

    public async Task<UserHardwareProfileDto> AddUserProfileAsync(Guid userId, UserHardwareProfileDto dto)
    {
        var profile = new UserHardwareProfile
        {
            UserId = userId, Name = dto.Name, PrimaryGpuHardwareId = dto.PrimaryGpuHardwareId,
            GpuText = dto.GpuText, VramGb = dto.VramGb, RamGb = dto.RamGb,
            CpuText = dto.CpuText, OperatingSystem = dto.OperatingSystem
        };
        _db.UserHardwareProfiles.Add(profile);
        await _db.SaveChangesAsync();
        return new UserHardwareProfileDto
        {
            Id = profile.Id, UserId = profile.UserId, Name = profile.Name,
            PrimaryGpuHardwareId = profile.PrimaryGpuHardwareId, GpuText = profile.GpuText,
            VramGb = profile.VramGb, RamGb = profile.RamGb, CpuText = profile.CpuText,
            OperatingSystem = profile.OperatingSystem
        };
    }

    public async Task<bool> RemoveUserProfileAsync(Guid id, Guid userId)
    {
        var h = await _db.UserHardwareProfiles.FindAsync(id);
        if (h is null || h.UserId != userId) return false;
        _db.UserHardwareProfiles.Remove(h);
        await _db.SaveChangesAsync();
        return true;
    }
}
