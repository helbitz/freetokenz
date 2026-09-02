using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Primitives;

namespace AiHub.Api.Controllers;

/// <summary>
/// Public API v1 for structured data access (IDEA §51).
/// Endpoints:
/// GET /api/public/models, /providers, /free-offers, /pricing, /benchmarks, /changes
/// </summary>
[ApiController]
[Route("api/public")]
[Tags("Public API")]
public class PublicApiController : ControllerBase
{
    private readonly PublicApiEnforcer _enforcer;
    private readonly ProviderService _providers;
    private readonly ModelService _models;
    private readonly FreeOfferService _freeOffers;
    private readonly PricingService _pricing;
    private readonly ChangeEventService _changes;

    public PublicApiController(
        PublicApiEnforcer enforcer,
        ProviderService providers,
        ModelService models,
        FreeOfferService freeOffers,
        PricingService pricing,
        ChangeEventService changes)
    {
        _enforcer = enforcer;
        _providers = providers;
        _models = models;
        _freeOffers = freeOffers;
        _pricing = pricing;
        _changes = changes;
    }

    private IActionResult UnauthorizedResult() =>
        StatusCode(401, ApiResponse<object>.Fail("UNAUTHORIZED", "A valid API key is required.", 401));

    private IActionResult RateLimitedResult() =>
        StatusCode(429, ApiResponse<object>.Fail("RATE_LIMITED", "Too many requests. Please retry later.", 429));

    [HttpGet("models")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PublicModelDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> Models([FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        var result = await _models.ListAsync(new ModelFilter { Query = q, Page = page, PageSize = pageSize });
        var pagination = new PaginationMeta { Page = result.Page, PageSize = result.PageSize, TotalItems = result.Total };
        var items = result.Items.Select(MapModel).ToList();
        return Ok(ApiResponse<PagedResult<PublicModelDto>>.Ok(new PagedResult<PublicModelDto>(items, result.Total, result.Page, result.PageSize), pagination));
    }

    [HttpGet("providers")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PublicProviderDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> Providers([FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        var result = await _providers.ListAsync(q, page, pageSize);
        var pagination = new PaginationMeta { Page = result.Page, PageSize = result.PageSize, TotalItems = result.Total };
        var items = result.Items.Select(MapProvider).ToList();
        return Ok(ApiResponse<PagedResult<PublicProviderDto>>.Ok(new PagedResult<PublicProviderDto>(items, result.Total, result.Page, result.PageSize), pagination));
    }

    [HttpGet("free-offers")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PublicFreeOfferDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> FreeOffers([FromQuery] string? provider, [FromQuery] string? modelType, [FromQuery] bool? api, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        var result = await _freeOffers.ListAsync(new FreeOfferFilter { Provider = provider, ModelType = modelType, Api = api, Page = page, PageSize = pageSize });
        var pagination = new PaginationMeta { Page = result.Page, PageSize = result.PageSize, TotalItems = result.Total };
        var items = result.Items.Select(MapFreeOffer).ToList();
        return Ok(ApiResponse<PagedResult<PublicFreeOfferDto>>.Ok(new PagedResult<PublicFreeOfferDto>(items, result.Total, result.Page, result.PageSize), pagination));
    }

    [HttpGet("pricing")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PublicPricingDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> Pricing([FromQuery] string? provider, [FromQuery] string? model, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        var result = await _pricing.CompareAsync(provider, model, null, page, pageSize);
        var pagination = new PaginationMeta { Page = result.Page, PageSize = result.PageSize, TotalItems = result.Total };
        var items = result.Items.Select(MapPricing).ToList();
        return Ok(ApiResponse<PagedResult<PublicPricingDto>>.Ok(new PagedResult<PublicPricingDto>(items, result.Total, result.Page, result.PageSize), pagination));
    }

    [HttpGet("benchmarks")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<PublicBenchmarkDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> Benchmarks([FromQuery] Guid? modelId, [FromQuery] Guid? providerId)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        // Public listing expanded when benchmark projections are exposed.
        return Ok(ApiResponse<IReadOnlyList<PublicBenchmarkDto>>.Ok(Array.Empty<PublicBenchmarkDto>()));
    }

    [HttpGet("changes")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PublicChangeEventDto>>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    [ProducesResponseType(typeof(ApiResponse<object>), 429)]
    public async Task<IActionResult> Changes([FromQuery] string? window, [FromQuery] string? provider, [FromQuery] string? model, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        if (!Authorize()) return UnauthorizedResult();
        if (!_enforcer.TryAllow(Request)) return RateLimitedResult();

        var result = await _changes.ListAsync(new ChangeEventFilter { Window = window, Provider = provider, Model = model, Page = page, PageSize = pageSize });
        var pagination = new PaginationMeta { Page = result.Page, PageSize = result.PageSize, TotalItems = result.Total };
        var items = result.Items.Select(MapChange).ToList();
        return Ok(ApiResponse<PagedResult<PublicChangeEventDto>>.Ok(new PagedResult<PublicChangeEventDto>(items, result.Total, result.Page, result.PageSize), pagination));
    }

    private static PublicModelDto MapModel(ModelSummaryDto x) => new()
    {
        Id = x.Id,
        Slug = x.Slug,
        Name = x.Name,
        Developer = x.Developer,
        ContextWindow = x.ContextWindow,
        Modalities = x.Modalities
    };

    private static PublicProviderDto MapProvider(ProviderSummaryDto x) => new()
    {
        Id = x.Id,
        Slug = x.Slug,
        Name = x.Name,
        ApiCompatible = x.ApiCompatible,
        OpenAiCompatible = x.OpenAiCompatible,
        ReliabilityScore = x.ReliabilityScore
    };

    private static PublicFreeOfferDto MapFreeOffer(FreeOfferSummaryDto x) => new()
    {
        Id = x.Id,
        ProviderName = x.ProviderName,
        ModelName = x.ModelName,
        AccessType = x.AccessType,
        RequestsPerDay = x.RequestsPerDay,
        ContextWindow = x.ContextWindow,
        Api = x.Api
    };

    private static PublicPricingDto MapPricing(PricingComparisonDto x) => new()
    {
        Id = x.Id,
        ModelName = x.ModelName,
        ProviderName = x.ProviderName,
        InputCostPerM = x.InputCostPerM,
        OutputCostPerM = x.OutputCostPerM,
        CachedInputCostPerM = x.CachedInputCostPerM,
        HasFreeTier = x.HasFreeTier,
        ContextWindow = x.ContextWindow
    };

    private static PublicChangeEventDto MapChange(ChangeEventDto x) => new()
    {
        Id = x.Id,
        ChangeType = x.ChangeType,
        ModelName = x.ModelName,
        ProviderName = x.ProviderName,
        OccurredAtUtc = x.OccurredAtUtc,
        OldValue = x.OldValue,
        NewValue = x.NewValue,
        Confidence = x.Confidence,
        SourceUrl = x.SourceUrl
    };

    private bool Authorize() => _enforcer.TryAuthenticate(Request);
}
