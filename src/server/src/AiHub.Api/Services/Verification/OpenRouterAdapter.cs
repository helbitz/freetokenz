using System.Text.Json;
using System.Text.Json.Serialization;

namespace AiHub.Api.Services.Verification;

/// <summary>
/// Working reference adapter for OpenRouter's public, keyless model catalog
/// (https://openrouter.ai/api/v1/models). It is machine-readable and lists
/// both paid per-token pricing and the <c>:free</c> variants of models, which
/// makes it the ideal end-to-end proof for the verification pipeline; every
/// snapshot joins our Provider rows through the vendor prefix of each model
/// id ("anthropic/claude-3-5-haiku" → slug "anthropic").
/// </summary>
public sealed class OpenRouterAdapter : IProviderVerificationAdapter
{
    public const string ModelsUrl = "https://openrouter.ai/api/v1/models";

    private readonly HttpClient _http;
    private readonly ILogger<OpenRouterAdapter> _logger;

    public OpenRouterAdapter(HttpClient http, ILogger<OpenRouterAdapter> logger)
    {
        _http = http;
        _logger = logger;
    }

    public string ProviderSlug => "openrouter";
    public string AdapterId => "openrouter-api";

    public async Task<ProviderSnapshot?> FetchAsync(CancellationToken ct)
    {
        string raw;
        try
        {
            raw = await _http.GetStringAsync(ModelsUrl, ct);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            // Expected failure mode (network/timeout): skip the run, don't retry-storm.
            _logger.LogWarning(ex, "OpenRouter catalog fetch failed; skipping this run.");
            return null;
        }

        var doc = JsonSerializer.Deserialize(raw, OpenRouterJsonContext.Default.OpenRouterCatalog);
        if (doc?.Data is not { Count: > 0 })
        {
            _logger.LogWarning("OpenRouter catalog empty or unparseable; skipping this run.");
            return null;
        }

        // Paid entries carry the pricing; ":free" siblings carry free-tier presence.
        var freeIds = doc.Data
            .Where(m => m.Id.EndsWith(":free", StringComparison.OrdinalIgnoreCase))
            .Select(m => m.Id[..^":free".Length])
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        var models = new List<SnapshotModel>();
        foreach (var m in doc.Data)
        {
            if (m.Id.EndsWith(":free", StringComparison.OrdinalIgnoreCase)) continue; // folded into base entry

            var parts = m.Id.Split('/', 2);
            if (parts.Length != 2 || string.IsNullOrWhiteSpace(m.Name)) continue;

            // OpenRouter titles models "OpenAI: GPT-4o Mini" — we store the bare name.
            var displayName = m.Name.Contains(':') ? m.Name.Split(':', 2)[1].Trim() : m.Name.Trim();

            models.Add(new SnapshotModel
            {
                ModelName = displayName,
                ProviderSlugOverride = parts[0].ToLowerInvariant(),
                InputUsdPerM = ParsePerToken(m.Pricing?.Prompt) is decimal p ? p * 1_000_000m : null,
                OutputUsdPerM = ParsePerToken(m.Pricing?.Completion) is decimal c ? c * 1_000_000m : null,
                HasFreeTier = freeIds.Contains(m.Id),
                FreeAccessType = freeIds.Contains(m.Id) ? "FreeTier" : null,
                // OpenRouter does not publish per-model free quotas in this feed — honest null.
                FreeRequestsPerDay = null,
                ContextWindow = m.ContextLength is > 0 ? m.ContextLength : null,
            });
        }

        return new ProviderSnapshot
        {
            ProviderSlug = ProviderSlug,
            SourceUrl = ModelsUrl,
            FetchedAtUtc = DateTime.UtcNow,
            RawJson = raw,
            Models = models,
        };
    }

    /// <summary>OpenRouter prices are USD per token; we store USD per 1M tokens.</summary>
    private static decimal? ParsePerToken(string? raw) =>
        decimal.TryParse(raw, System.Globalization.NumberStyles.Any,
            System.Globalization.CultureInfo.InvariantCulture, out var v) ? v : null;
}

// ---- DTOs (source-generated JSON to keep the API's cold path allocation-light) ----

internal sealed class OpenRouterCatalog
{
    [JsonPropertyName("data")] public List<OpenRouterModel>? Data { get; set; }
}

internal sealed class OpenRouterModel
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("name")] public string? Name { get; set; }
    [JsonPropertyName("context_length")] public long? ContextLength { get; set; }
    [JsonPropertyName("pricing")] public OpenRouterPricing? Pricing { get; set; }
}

internal sealed class OpenRouterPricing
{
    [JsonPropertyName("prompt")] public string? Prompt { get; set; }
    [JsonPropertyName("completion")] public string? Completion { get; set; }
}

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(OpenRouterCatalog))]
internal partial class OpenRouterJsonContext : JsonSerializerContext;
