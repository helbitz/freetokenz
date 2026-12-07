using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace AiHub.Api.Services;

public class SearchService
{
    private readonly ApplicationDbContext _db;
    public SearchService(ApplicationDbContext db) => _db = db;

    /// <summary>Parse a natural language query into structured SearchFilter criteria (§61).</summary>
    public async Task<SearchFilter> ParseNaturalLanguageAsync(string query)
    {
        var filter = new SearchFilter { Query = query };
        var lower = query.ToLowerInvariant();
        var intentParts = new List<string>();

        // GPU detection: "two 3090s", "one 4090", "3x 3080"
        var gpuMatch = Regex.Matches(lower, @"(\d+)?\s*x?\s*(?:gpus?|gpu)?\s*[-]?\s*(rtx\s*)?(3090|4090|3080|4080|3070|4070|3060|4060|h100|a100|3090\s*ti|4090\s*dd|3080\s*ti)", RegexOptions.IgnoreCase);
        foreach (Match m in gpuMatch)
        {
            var countStr = m.Groups[1].Value;
            var count = string.IsNullOrEmpty(countStr) ? 1 : int.Parse(countStr);
            var gpuName = m.Groups[2].Value.Trim() + m.Groups[3].Value.Trim();
            filter.Gpu = gpuName;
            filter.Count = count;
            intentParts.Add($"{count}× {gpuName}");
        }

        // VRAM: "64GB RAM", "32GB VRAM", "24GB"
        var vramMatch = Regex.Match(lower, @"(\d+)\s*(?:gb|gib)\s*(?:ram|vram|memory)", RegexOptions.IgnoreCase);
        if (vramMatch.Success)
        {
            filter.MinVramGb = int.Parse(vramMatch.Groups[1].Value);
            intentParts.Add($"{filter.MinVramGb}GB VRAM");
        }

        // Modality/capability: "coding model", "best for agents"
        if (Regex.IsMatch(lower, @"\bcoding\b|\bcode\b|programming", RegexOptions.IgnoreCase))
        {
            filter.Modality = "coding";
            filter.HasToolCalling = true;
            filter.HasApi = true;
            intentParts.Add("coding model");
        }

        if (Regex.IsMatch(lower, @"\bagent\b|agentic|for agents", RegexOptions.IgnoreCase))
        {
            filter.Capability = "agent";
            filter.HasToolCalling = true;
            intentParts.Add("agent-capable");
        }

        if (Regex.IsMatch(lower, @"\breasoning\b|deep\s*think", RegexOptions.IgnoreCase))
        {
            filter.Capability = "reasoning";
            filter.HasApi = true;
            intentParts.Add("reasoning");
        }

        if (Regex.IsMatch(lower, @"\bvision\b|image\b|visual", RegexOptions.IgnoreCase))
        {
            filter.HasVision = true;
            intentParts.Add("vision");
        }

        // Context: "long context", "128k context"
        var ctxMatch = Regex.Match(lower, @"(\d+)\s*k\s*context", RegexOptions.IgnoreCase);
        if (ctxMatch.Success)
        {
            filter.MinContext = int.Parse(ctxMatch.Groups[1].Value) * 1024;
            intentParts.Add($"{ctxMatch.Groups[1].Value}K context");
        }
        else if (Regex.IsMatch(lower, @"long\s*context|128k|200k|1m\s*context", RegexOptions.IgnoreCase))
        {
            filter.MinContext = 128000;
            intentParts.Add("long context");
        }

        // Free / budget
        if (Regex.IsMatch(lower, @"free|don't\s*want\s*to\s*spend|no\s*cost|at\s*no\s*charge|budget.?friendly|cheap|zero\s*cost", RegexOptions.IgnoreCase))
        {
            filter.FreeOnly = true;
            filter.HasApi = true;
            intentParts.Add("free");
        }

        // Parameter count: "70B model", "8B params"
        var paramMatch = Regex.Match(lower, @"(\d+)\s*[bB]\b\s*(?:params|parameters)?", RegexOptions.IgnoreCase);
        if (paramMatch.Success)
        {
            filter.MinParamsB = double.Parse(paramMatch.Groups[1].Value);
            intentParts.Add($"{paramMatch.Groups[1].Value}B params");
        }

        filter.NaturalLanguage = query;
        filter.ParsedIntent = string.Join(", ", intentParts);
        return filter;
    }

    /// <summary>Global search across Models with faceted filters (§33, §7.2).</summary>
    public async Task<PagedResult<SearchResultDto>> SearchAsync(SearchFilter f)
    {
        // If natural language query was provided, parse it first
        if (!string.IsNullOrEmpty(f.NaturalLanguage))
        {
            f = await ParseNaturalLanguageAsync(f.NaturalLanguage);
        }

        var query = _db.Models.AsNoTracking().AsQueryable();

        // Keyword search (existing behavior)
        if (!string.IsNullOrEmpty(f.Query) && string.IsNullOrEmpty(f.NaturalLanguage))
        {
            var q = f.Query.ToLower();
            query = query.Where(m =>
                EF.Functions.Like(m.Name.ToLower(), $"%{q}%") ||
                EF.Functions.Like((m.Developer ?? "").ToLower(), $"%{q}%") ||
                EF.Functions.Like((m.Family ?? "").ToLower(), $"%{q}%"));
        }

        // Natural language parsed filters
        if (!string.IsNullOrEmpty(f.NaturalLanguage))
        {
            if (!string.IsNullOrEmpty(f.Query) && f.Query != f.NaturalLanguage)
            {
                var q = f.Query.ToLower();
                query = query.Where(m =>
                    EF.Functions.Like(m.Name.ToLower(), $"%{q}%") ||
                    EF.Functions.Like((m.Developer ?? "").ToLower(), $"%{q}%") ||
                    EF.Functions.Like((m.Family ?? "").ToLower(), $"%{q}%"));
            }
        }

        if (f.MinContext.HasValue)
            query = query.Where(m => m.ContextWindow >= f.MinContext);

        if (f.HasApi || f.FreeOnly)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo =>
                    fo.AccessType == AccessType.CompletelyFree ||
                    fo.AccessType == AccessType.FreeTier ||
                    fo.AccessType == AccessType.FreeWithDailyQuota ||
                    fo.AccessType == AccessType.FreeWithMonthlyQuota)));
        }

        if (f.HasToolCalling)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.Capabilities.HasFlag(CapabilityFlags.ToolCalling))));
        }

        if (f.HasVision)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.Capabilities.HasFlag(CapabilityFlags.Vision))));
        }

        if (f.MinFreeRequestsPerDay.HasValue)
        {
            query = query.Where(m => m.ProviderModels.Any(pm =>
                pm.FreeOffers.Any(fo => fo.RequestsPerDay >= f.MinFreeRequestsPerDay)));
        }

        if (f.MinParamsB.HasValue)
        {
            query = query.Where(m => (m.ParameterCountB ?? 0) >= f.MinParamsB.Value);
        }

        var total = await query.CountAsync();

        var items = await query
            .OrderByDescending(m => m.LastVerifiedUtc)
            .ThenBy(m => m.Name)
            .Skip((f.Page - 1) * f.PageSize)
            .Take(f.PageSize)
            .Select(m => new SearchResultDto
            {
                ModelId = m.Id,
                ModelSlug = m.Slug,
                ModelName = m.Name,
                ModelDeveloper = m.Developer,
                ModelModalities = m.Modalities.ToString(),
                ModelContextWindow = m.ContextWindow,
                ModelParametersB = m.ParameterCountB,
                LastVerifiedUtc = m.LastVerifiedUtc
            })
            .ToListAsync();

        return new PagedResult<SearchResultDto>(items, total, f.Page, f.PageSize);
    }
}

public class SearchFilter
{
    public string? Query { get; set; }
    public string? NaturalLanguage { get; set; }
    public string? ParsedIntent { get; set; }
    public string? Provider { get; set; }
    public long? MinContext { get; set; }
    public bool HasApi { get; set; }
    public bool HasToolCalling { get; set; }
    public bool HasVision { get; set; }
    public int? MinFreeRequestsPerDay { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;

    // Natural language parsed fields (§61)
    public string? Gpu { get; set; }
    public int Count { get; set; } = 1;
    public int? MinVramGb { get; set; }
    public string? Modality { get; set; }
    public string? Capability { get; set; }
    public bool FreeOnly { get; set; }
    public double? MinParamsB { get; set; }
}

public class SearchResultDto
{
    public Guid ModelId { get; set; }
    public string ModelSlug { get; set; } = "";
    public string ModelName { get; set; } = "";
    public string? ModelDeveloper { get; set; }
    public string? ModelModalities { get; set; }
    public long? ModelContextWindow { get; set; }
    public double? ModelParametersB { get; set; }
    public DateTime? LastVerifiedUtc { get; set; }
}
