using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/free-offers")]
[Tags("Free AI")]
public class FreeOffersController : ControllerBase
{
    private readonly FreeOfferService _freeOffers;

    public FreeOffersController(FreeOfferService freeOffers) => _freeOffers = freeOffers;

    /// <summary>Free AI directory with full filter set (IDEA §7).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<FreeOfferSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<FreeOfferSummaryDto>>>> List(
        [FromQuery] string? query,
        [FromQuery] string? provider,
        [FromQuery] string? modelType,
        [FromQuery] string? accessType,
        [FromQuery] bool? toolCalling,
        [FromQuery] bool? vision,
        [FromQuery] bool? api,
        [FromQuery] string? signupRequirement,
        [FromQuery] int? minRequestsPerDay,
        [FromQuery] long? minContextWindow,
        [FromQuery] string? sortBy,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var filter = new FreeOfferFilter
        {
            Query = query, Provider = provider, ModelType = modelType,
            AccessType = accessType, ToolCalling = toolCalling, Vision = vision,
            Api = api, SignupRequirement = signupRequirement,
            MinRequestsPerDay = minRequestsPerDay, MinContextWindow = minContextWindow,
            SortBy = sortBy, Page = page, PageSize = pageSize
        };
        var result = await _freeOffers.ListAsync(filter);
        return Ok(ApiResponse<PagedResult<FreeOfferSummaryDto>>.Ok(result,
            pagination: new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = result.Total }));
    }

    /// <summary>Single free offer detail.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<FreeOfferSummaryDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<FreeOfferSummaryDto>), 404)]
    public async Task<ActionResult<ApiResponse<FreeOfferSummaryDto>>> GetById(Guid id)
    {
        var dto = await _freeOffers.GetByIdAsync(id);
        if (dto is null) return Ok(ApiResponse<FreeOfferSummaryDto>.Fail("NOT_FOUND", "Free offer not found", 404));
        return Ok(ApiResponse<FreeOfferSummaryDto>.Ok(dto));
    }
}
