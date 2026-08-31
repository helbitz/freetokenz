using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Free offer queries for the Free AI directory (IDEA §7). Implements the full
/// filter set from §7.2: provider, model type, free limit, context, features, access, signup.
/// </summary>
public class FreeOfferService
{
    private readonly ApplicationDbContext _db;

    public FreeOfferService(ApplicationDbContext db) => _db = db;

    public async Task<PagedResult<FreeOfferSummaryDto>> ListAsync(FreeOfferFilter f)
    {
        var query = _db.FreeOffers.AsNoTracking()
            .Include(o => o.ProviderModel).ThenInclude(pm => pm.Provider)
            .Include(o => o.ProviderModel).ThenInclude(pm => pm.Model)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(f.Query))
            query = query.Where(o =>
                (o.ProviderModel.Model != null && o.ProviderModel.Model.Name.Contains(f.Query)) ||
                (o.ProviderModel.Provider != null && o.ProviderModel.Provider.Name.Contains(f.Query)));

        if (!string.IsNullOrWhiteSpace(f.Provider))
            query = query.Where(o => o.ProviderModel.Provider != null && o.ProviderModel.Provider.Slug == f.Provider);

        if (!string.IsNullOrWhiteSpace(f.AccessType))
            query = query.Where(o => o.AccessType.ToString() == f.AccessType);

        if (!string.IsNullOrWhiteSpace(f.SignupRequirement))
            query = query.Where(o => o.SignupRequirement.ToString() == f.SignupRequirement);

        if (f.ToolCalling == true)
            query = query.Where(o => (o.Capabilities & CapabilityFlags.ToolCalling) != 0);
        if (f.Vision == true)
            query = query.Where(o => (o.Capabilities & CapabilityFlags.Vision) != 0);
        if (f.Api == true)
            query = query.Where(o => (o.Channels & AccessChannel.Api) != 0);

        if (f.MinRequestsPerDay.HasValue)
            query = query.Where(o => o.RequestsPerDay >= f.MinRequestsPerDay);
        if (f.MinContextWindow.HasValue)
            query = query.Where(o => o.ContextWindow >= f.MinContextWindow);

        // Model type filter (coding/vision/reasoning) applies via the model's modalities/caps
        if (!string.IsNullOrWhiteSpace(f.ModelType))
        {
            query = f.ModelType.ToLower() switch
            {
                "coding" => query.Where(o => o.ProviderModel.Model != null && (o.ProviderModel.Model.Modalities & Modality.Code) != 0),
                "vision" => query.Where(o => o.ProviderModel.Model != null && (o.ProviderModel.Model.Modalities & Modality.Image) != 0),
                "reasoning" => query.Where(o => (o.Capabilities & CapabilityFlags.Reasoning) != 0),
                "text" => query.Where(o => o.ProviderModel.Model != null && (o.ProviderModel.Model.Modalities & Modality.Text) != 0),
                _ => query
            };
        }

        query = f.SortBy?.ToLower() switch
        {
            "requests" => query.OrderByDescending(o => o.RequestsPerDay ?? 0),
            "context" => query.OrderByDescending(o => o.ContextWindow ?? 0),
            _ => query.OrderBy(o => o.ProviderModel.Provider != null ? o.ProviderModel.Provider.Name : "")
        };

        var total = await query.CountAsync();
        var items = await query
            .Skip((f.Page - 1) * f.PageSize)
            .Take(f.PageSize)
            .Select(o => new FreeOfferSummaryDto
            {
                Id = o.Id,
                ProviderName = o.ProviderModel.Provider != null ? o.ProviderModel.Provider.Name : "",
                ModelName = o.ProviderModel.Model != null ? o.ProviderModel.Model.Name : "",
                AccessType = o.AccessType.ToString(),
                RequestsPerDay = o.RequestsPerDay,
                RequestsPerMinute = o.RequestsPerMinute,
                InputTokensPerMonth = o.InputTokensPerMonth,
                OutputTokensPerMonth = o.OutputTokensPerMonth,
                ContextWindow = o.ContextWindow,
                ToolCalling = (o.Capabilities & CapabilityFlags.ToolCalling) != 0,
                Vision = (o.Capabilities & CapabilityFlags.Vision) != 0,
                Api = (o.Channels & AccessChannel.Api) != 0,
                Provenance = new ProvenanceDto
                {
                    Confidence = o.Confidence.ToString(),
                    LastVerifiedUtc = o.LastVerifiedUtc,
                    FreshnessCategory = Freshness.For(o.LastVerifiedUtc)
                }
            })
            .ToListAsync();

        return new PagedResult<FreeOfferSummaryDto>(items, total, f.Page, f.PageSize);
    }

    public async Task<FreeOfferSummaryDto?> GetByIdAsync(Guid id)
    {
        var o = await _db.FreeOffers.AsNoTracking()
            .Include(x => x.ProviderModel).ThenInclude(pm => pm.Provider)
            .Include(x => x.ProviderModel).ThenInclude(pm => pm.Model)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (o is null) return null;

        return new FreeOfferSummaryDto
        {
            Id = o.Id,
            ProviderName = o.ProviderModel.Provider?.Name ?? "",
            ModelName = o.ProviderModel.Model?.Name ?? "",
            AccessType = o.AccessType.ToString(),
            RequestsPerDay = o.RequestsPerDay,
            RequestsPerMinute = o.RequestsPerMinute,
            InputTokensPerMonth = o.InputTokensPerMonth,
            OutputTokensPerMonth = o.OutputTokensPerMonth,
            ContextWindow = o.ContextWindow,
            ToolCalling = (o.Capabilities & CapabilityFlags.ToolCalling) != 0,
            Vision = (o.Capabilities & CapabilityFlags.Vision) != 0,
            Api = (o.Channels & AccessChannel.Api) != 0,
            Provenance = new ProvenanceDto
            {
                Confidence = o.Confidence.ToString(),
                LastVerifiedUtc = o.LastVerifiedUtc,
                FreshnessCategory = Freshness.For(o.LastVerifiedUtc)
            }
        };
    }
}
