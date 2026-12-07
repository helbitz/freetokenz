namespace AiHub.Api.Services;

using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Primitives;

/// <summary>
/// Shared public-API concerns: authentication + rate limiting.
/// </summary>
public class ApiKeyAuthService
{
    private readonly IApiKeyStore _store;
    private readonly RateLimiterService _limiter;

    public ApiKeyAuthService(IApiKeyStore store, RateLimiterService limiter)
    {
        _store = store;
        _limiter = limiter;
    }

    public bool IsAuthenticated(HttpRequest request)
    {
        if (!request.Headers.TryGetValue("X-Api-Key", out StringValues apiKey)) return false;
        return _store.TryValidate(apiKey.ToString(), out _);
    }

    public bool AllowRequest(HttpRequest request)
    {
        // Key on the actual TCP peer, never on a client-controllable header.
        var clientKey = request.HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return _limiter.TryAcquire(clientKey);
    }
}
