using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// User account and community queries (IDEA §31–§32, §30, §22, §29).
/// </summary>
public class CommunityService
{
    private readonly ApplicationDbContext _db;

    public CommunityService(ApplicationDbContext db) => _db = db;

    // ---- User profile (§31) ----
    public virtual async Task<UserProfileDto?> GetProfileAsync(Guid userId)
    {
        var user = await _db.Users
            .AsNoTracking()
            .Include(u => u.HardwareProfiles)
            .Include(u => u.Watchlists)
            .Include(u => u.Alerts)
            .Include(u => u.Reviews)
            .Include(u => u.CommunityBenchmarks)
            .FirstOrDefaultAsync(u => u.Id == userId);
        if (user is null) return null;

        return new UserProfileDto
        {
            Id = user.Id, Email = user.Email, DisplayName = user.DisplayName,
            ReputationLevel = user.ReputationLevel, ReputationScore = user.ReputationScore,
            IsAdmin = user.IsAdmin,
            HardwareProfiles = user.HardwareProfiles.Select(h => new UserHardwareProfileDto
            {
                Id = h.Id, UserId = h.UserId, Name = h.Name,
                PrimaryGpuHardwareId = h.PrimaryGpuHardwareId, GpuText = h.GpuText,
                VramGb = h.VramGb, RamGb = h.RamGb, CpuText = h.CpuText,
                OperatingSystem = h.OperatingSystem
            }).ToList(),
            Watchlists = user.Watchlists.Select(w => new WatchlistDto
            {
                Id = w.Id, UserId = w.UserId, ModelId = w.ModelId, ProviderId = w.ProviderId,
                FreeOfferId = w.FreeOfferId, PricingPlanId = w.PricingPlanId, WatchKind = w.WatchKind
            }).ToList(),
            Alerts = user.Alerts.Select(a => new AlertDto
            {
                Id = a.Id, UserId = a.UserId, Condition = a.Condition, ModelId = a.ModelId,
                ProviderId = a.ProviderId, EmailEnabled = a.EmailEnabled, BrowserEnabled = a.BrowserEnabled,
                IsActive = a.IsActive, LastTriggeredUtc = a.LastTriggeredUtc
            }).ToList(),
            Reviews = user.Reviews.Select(r => new ReviewDto
            {
                Id = r.Id, UserId = r.UserId, ModelId = r.ModelId, ProviderId = r.ProviderId,
                ToolId = r.ToolId, AgentId = r.AgentId, RuntimeId = r.RuntimeId,
                ModelQuality = r.ModelQuality, Coding = r.Coding, Reasoning = r.Reasoning,
                Speed = r.Speed, Reliability = r.Reliability, WouldRecommend = r.WouldRecommend,
                HardwareText = r.HardwareText, ProviderText = r.ProviderText, RuntimeText = r.RuntimeText,
                Body = r.Body, DateTested = r.DateTested, AuthorDisplayName = r.User?.DisplayName
            }).ToList(),
            Benchmarks = user.CommunityBenchmarks.Select(b => new CommunityBenchmarkDto
            {
                Id = b.Id, ModelId = b.ModelId, HardwareId = b.HardwareId,
                QuantizationId = b.QuantizationId, RuntimeId = b.RuntimeId,
                HardwareText = b.HardwareText, QuantizationText = b.QuantizationText,
                RuntimeText = b.RuntimeText, ModelVersionText = b.ModelVersionText,
                ContextLength = b.ContextLength, BatchSize = b.BatchSize,
                PromptEvaluation = b.PromptEvaluation, TokensPerSecond = b.TokensPerSecond,
                PromptProcessingSpeed = b.PromptProcessingSpeed, TimeToFirstTokenMs = b.TimeToFirstTokenMs,
                TrustScore = b.TrustScore, IsApproved = b.IsApproved,
                SubmittedAtUtc = b.SubmittedAtUtc
            }).ToList()
        };
    }

    // ---- Watchlists (§14, §31) ----
    public async Task<List<WatchlistDto>> GetWatchlistsAsync(Guid userId)
    {
        return await _db.Watchlists.AsNoTracking()
            .Where(w => w.UserId == userId)
            .Select(w => new WatchlistDto
            {
                Id = w.Id, UserId = w.UserId, ModelId = w.ModelId, ProviderId = w.ProviderId,
                FreeOfferId = w.FreeOfferId, PricingPlanId = w.PricingPlanId, WatchKind = w.WatchKind
            })
            .ToListAsync();
    }

    public async Task<WatchlistDto?> AddWatchlistAsync(WatchlistDto dto)
    {
        var entry = new Watchlist
        {
            UserId = dto.UserId, ModelId = dto.ModelId, ProviderId = dto.ProviderId,
            FreeOfferId = dto.FreeOfferId, PricingPlanId = dto.PricingPlanId, WatchKind = dto.WatchKind
        };
        _db.Watchlists.Add(entry);
        await _db.SaveChangesAsync();
        return new WatchlistDto { Id = entry.Id, UserId = entry.UserId, ModelId = entry.ModelId, ProviderId = entry.ProviderId, FreeOfferId = entry.FreeOfferId, PricingPlanId = entry.PricingPlanId, WatchKind = entry.WatchKind };
    }

    public async Task<bool> RemoveWatchlistAsync(Guid id, Guid userId)
    {
        var w = await _db.Watchlists.FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
        if (w is null) return false;
        _db.Watchlists.Remove(w);
        await _db.SaveChangesAsync();
        return true;
    }

    // ---- Alerts (§14) ----
    public async Task<List<AlertDto>> GetAlertsAsync(Guid userId)
    {
        return await _db.Alerts.AsNoTracking()
            .Where(a => a.UserId == userId)
            .Select(a => new AlertDto
            {
                Id = a.Id, UserId = a.UserId, Condition = a.Condition, ModelId = a.ModelId,
                ProviderId = a.ProviderId, EmailEnabled = a.EmailEnabled, BrowserEnabled = a.BrowserEnabled,
                IsActive = a.IsActive, LastTriggeredUtc = a.LastTriggeredUtc
            })
            .ToListAsync();
    }

    public virtual async Task<AlertDto> CreateAlertAsync(AlertDto dto)
    {
        var alert = new Alert
        {
            UserId = dto.UserId, Condition = dto.Condition, ModelId = dto.ModelId,
            ProviderId = dto.ProviderId, EmailEnabled = dto.EmailEnabled,
            BrowserEnabled = dto.BrowserEnabled, IsActive = true
        };
        _db.Alerts.Add(alert);
        await _db.SaveChangesAsync();
        return new AlertDto { Id = alert.Id, UserId = alert.UserId, Condition = alert.Condition, ModelId = alert.ModelId, ProviderId = alert.ProviderId, EmailEnabled = alert.EmailEnabled, BrowserEnabled = alert.BrowserEnabled, IsActive = alert.IsActive };
    }

    // ---- Reviews (§30) ----
    public async Task<List<ReviewDto>> GetReviewsAsync(Guid? modelId = null, int pageSize = 20)
    {
        var query = _db.Reviews.AsNoTracking().Include(r => r.User).AsQueryable();
        if (modelId.HasValue) query = query.Where(r => r.ModelId == modelId);

        return await query
            .OrderByDescending(r => r.CreatedAtUtc)
            .Take(pageSize)
            .Select(r => new ReviewDto
            {
                Id = r.Id, UserId = r.UserId, ModelId = r.ModelId, ProviderId = r.ProviderId,
                ToolId = r.ToolId, AgentId = r.AgentId, RuntimeId = r.RuntimeId,
                ModelQuality = r.ModelQuality, Coding = r.Coding, Reasoning = r.Reasoning,
                Speed = r.Speed, Reliability = r.Reliability, WouldRecommend = r.WouldRecommend,
                HardwareText = r.HardwareText, ProviderText = r.ProviderText, RuntimeText = r.RuntimeText,
                Body = r.Body, DateTested = r.DateTested
            })
            .ToListAsync();
    }

    public async Task<ReviewDto> CreateReviewAsync(ReviewDto dto)
    {
        var review = new Review
        {
            UserId = dto.UserId, ModelId = dto.ModelId, ProviderId = dto.ProviderId,
            ToolId = dto.ToolId, AgentId = dto.AgentId, RuntimeId = dto.RuntimeId,
            ModelQuality = dto.ModelQuality, Coding = dto.Coding, Reasoning = dto.Reasoning,
            Speed = dto.Speed, Reliability = dto.Reliability, WouldRecommend = dto.WouldRecommend,
            HardwareText = dto.HardwareText, ProviderText = dto.ProviderText, RuntimeText = dto.RuntimeText,
            Body = dto.Body, DateTested = dto.DateTested
        };
        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();
        return new ReviewDto
        {
            Id = review.Id, UserId = review.UserId, ModelId = review.ModelId,
            ModelQuality = review.ModelQuality, Coding = review.Coding,
            AuthorDisplayName = review.User?.DisplayName
        };
    }

    // ---- Community Benchmarks (§22) ----
    public async Task<List<CommunityBenchmarkDto>> GetBenchmarksAsync(int pageSize = 20)
    {
        return await _db.CommunityBenchmarks.AsNoTracking()
            .OrderByDescending(b => b.SubmittedAtUtc)
            .Take(pageSize)
            .Select(b => new CommunityBenchmarkDto
            {
                Id = b.Id, ModelId = b.ModelId, HardwareId = b.HardwareId,
                QuantizationId = b.QuantizationId, RuntimeId = b.RuntimeId,
                HardwareText = b.HardwareText, QuantizationText = b.QuantizationText,
                RuntimeText = b.RuntimeText, ModelVersionText = b.ModelVersionText,
                ContextLength = b.ContextLength, BatchSize = b.BatchSize,
                PromptEvaluation = b.PromptEvaluation, TokensPerSecond = b.TokensPerSecond,
                PromptProcessingSpeed = b.PromptProcessingSpeed, TimeToFirstTokenMs = b.TimeToFirstTokenMs,
                TrustScore = b.TrustScore, IsApproved = b.IsApproved,
                SubmittedAtUtc = b.SubmittedAtUtc
            })
            .ToListAsync();
    }

    public async Task<CommunityBenchmarkDto> SubmitBenchmarkAsync(CommunityBenchmarkDto dto)
    {
        var bench = new CommunityBenchmark
        {
            ModelId = dto.ModelId, HardwareId = dto.HardwareId,
            QuantizationId = dto.QuantizationId, RuntimeId = dto.RuntimeId,
            HardwareText = dto.HardwareText, QuantizationText = dto.QuantizationText,
            RuntimeText = dto.RuntimeText, ModelVersionText = dto.ModelVersionText,
            ContextLength = dto.ContextLength, BatchSize = dto.BatchSize,
            PromptEvaluation = dto.PromptEvaluation, TokensPerSecond = dto.TokensPerSecond,
            PromptProcessingSpeed = dto.PromptProcessingSpeed, TimeToFirstTokenMs = dto.TimeToFirstTokenMs,
            TrustScore = dto.TrustScore, IsApproved = false
        };
        _db.CommunityBenchmarks.Add(bench);
        await _db.SaveChangesAsync();
        return new CommunityBenchmarkDto { Id = bench.Id, ModelId = bench.ModelId, IsApproved = false, SubmittedAtUtc = bench.SubmittedAtUtc };
    }

    // ---- Forum (§29 — architecture) ----
    public async Task<List<ForumCategoryDto>> GetForumCategoriesAsync()
    {
        var cats = await _db.ForumCategories.AsNoTracking()
            .Include(fc => fc.Threads)
            .ToListAsync();

        return cats.Select(fc => new ForumCategoryDto
        {
            Id = fc.Id, Slug = fc.Slug, Name = fc.Name, Description = fc.Description,
            Threads = fc.Threads.Select(t => new ForumThreadDto
            {
                Id = t.Id, ForumCategoryId = t.ForumCategoryId, AuthorUserId = t.AuthorUserId,
                Title = t.Title, Body = t.Body, Upvotes = t.Upvotes, IsResolved = t.IsResolved,
                CreatedAtUtc = t.CreatedAtUtc, AuthorDisplayName = t.AuthorUser != null ? t.AuthorUser.DisplayName : null,
                Posts = t.Posts.Select(p => new ForumPostDto
                {
                    Id = p.Id, ForumThreadId = p.ForumThreadId, AuthorUserId = p.AuthorUserId,
                    Body = p.Body, Upvotes = p.Upvotes, IsAcceptedAnswer = p.IsAcceptedAnswer,
                    CreatedAtUtc = p.CreatedAtUtc, AuthorDisplayName = p.AuthorUser != null ? p.AuthorUser.DisplayName : null
                }).ToList()
            }).ToList()
        }).ToList();
    }
}