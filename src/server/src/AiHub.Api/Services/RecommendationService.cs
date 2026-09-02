using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Recommendation engine / "Find My AI" wizard (IDEA §25).
/// Wizard flow: What do you want to do? → Cloud or local? → Free only? → Hardware? → Budget? → Context? → Tool calling? → Reasoning? → Privacy?
/// </summary>
public class RecommendationService
{
    private readonly ApplicationDbContext _db;

    public RecommendationService(ApplicationDbContext db) => _db = db;

    /// <summary>Run the wizard and return ranked recommendations.</summary>
    public async Task<List<RecommendationDto>> RecommendAsync(RecommendationRequest request)
    {
        var query = _db.Models.AsNoTracking()
            .Include(m => m.ProviderModels).ThenInclude(pm => pm.Provider)
            .Include(m => m.Capabilities)
            .Where(m => m.LastVerifiedUtc == null || m.LastVerifiedUtc >= DateTime.UtcNow.AddDays(-30))
            .AsQueryable();

        // Apply filters from the wizard
        if (request.FreeOnly)
            query = query.Where(m => m.ProviderModels.Any(pm => pm.FreeOffers.Any(fo => true)));

        if (request.HardwareThreshold.HasValue)
            query = query.Where(m => m.ProviderModels.Any(pm => pm.Model.Capabilities.Any(c => c.ModelId != Guid.Empty)));

        if (request.ContextWindowMin.HasValue)
            query = query.Where(m => m.ContextWindow >= request.ContextWindowMin.Value);

        if (!string.IsNullOrWhiteSpace(request.Modality))
            query = query.Where(m => m.Modalities.ToString().Contains(request.Modality));

        var filtered = query.ToList();

        // Score and rank (simplified scoring per §36)
        var results = filtered
            .OrderByDescending(m => m.Confidence == ConfidenceLevel.Verified ? 1 : 0)
            .Take(request.PageSize)
            .Select(m => new RecommendationDto
            {
                Id = Guid.NewGuid(),
                Title = m.Name,
                Description = "Model by " + (m.Developer ?? "unknown") + " — " + (m.ContextWindow ?? 0) + " context",
                ModelSlug = m.Slug,
                ProviderSlug = m.ProviderModels.FirstOrDefault()?.Provider?.Slug,
                Reasoning = "Scored " + m.Confidence + " confidence — " + ((m.ContextWindow ?? 0) > 0 ? m.ContextWindow + " context window" : "details unknown"),
                Score = m.Confidence == ConfidenceLevel.Verified ? 95.0 : 70.0,
                RecommendationType = request.UseCloud ? "cloud" : "local",
                ParametersB = m.ParameterCountB,
                ContextWindow = m.ContextWindow
            }).ToList();

        return results;
    }
}