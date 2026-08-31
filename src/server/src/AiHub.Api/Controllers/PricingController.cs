using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/pricing")]
[Tags("Pricing")]
public class PricingController : ControllerBase
{
    private readonly PricingService _pricing;

    public PricingController(PricingService pricing) => _pricing = pricing;

    /// <summary>Pricing comparison across providers/models (IDEA §12).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<PricingComparisonDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<PricingComparisonDto>>>> Compare(
        [FromQuery] string? provider,
        [FromQuery] string? model,
        [FromQuery] long? minContext,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var result = await _pricing.CompareAsync(provider, model, minContext, page, pageSize);
        return Ok(ApiResponse<PagedResult<PricingComparisonDto>>.Ok(result,
            pagination: new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = result.Total }));
    }

    /// <summary>Workload cost calculator (IDEA §12).</summary>
    [HttpPost("estimate")]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<WorkloadEstimateDto>>), 200)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<WorkloadEstimateDto>>>> Estimate([FromBody] WorkloadEstimateRequest req)
    {
        if (req is null) return Ok(ApiResponse<IReadOnlyList<WorkloadEstimateDto>>.Fail("REQUEST_EMPTY", "Request body required", 400));
        var result = await _pricing.EstimateWorkloadAsync(req);
        return Ok(ApiResponse<IReadOnlyList<WorkloadEstimateDto>>.Ok(result));
    }
}
