namespace AiHub.Api.Services;

using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Primitives;

/// <summary>
/// Public API enforcement utilities shared by controllers and bot/background jobs.
/// Keeps auth + rate-limit behavior in one place for §51/Discord/Telegram integrations.
/// </summary>
public class PublicApiEnforcer
{
    private readonly IApiKeyStore _keyStore;
    private readonly RateLimiterService _limiter;

    public PublicApiEnforcer(IApiKeyStore keyStore, RateLimiterService limiter)
    {
        _keyStore = keyStore;
        _limiter = limiter;
    }

    public bool TryAuthenticate(HttpRequest request)
    {
        if (!request.Headers.TryGetValue("X-Api-Key", out StringValues apiKey)) return false;
        return _keyStore.TryValidate(apiKey.ToString(), out _);
    }

    public bool TryAllow(HttpRequest request)
    {
        // Key on the actual TCP peer, never on a client-controllable header.
        // If deployed behind a reverse proxy, configure UseForwardedHeaders with
        // explicit KnownProxies/KnownNetworks in Program.cs before trusting XFF.
        var client = request.HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return _limiter.TryAcquire(client);
    }
}
