using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/providers")]
[Tags("Providers")]
public class ProvidersController : ControllerBase
{
    private readonly ProviderService _providers;

    public ProvidersController(ProviderService providers) => _providers = providers;

    /// <summary>Provider directory, with search (IDEA §11).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<ProviderSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<ProviderSummaryDto>>>> List(
        [FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var result = await _providers.ListAsync(q, page, pageSize);
        return Ok(ApiResponse<PagedResult<ProviderSummaryDto>>.Ok(result,
            pagination: new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = result.Total }));
    }

    /// <summary>Provider detail with its offered models (IDEA §11).</summary>
    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<ProviderDetailDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ProviderDetailDto>), 404)]
    public async Task<ActionResult<ApiResponse<ProviderDetailDto>>> GetBySlug(string slug)
    {
        var dto = await _providers.GetBySlugAsync(slug);
        if (dto is null) return Ok(ApiResponse<ProviderDetailDto>.Fail("NOT_FOUND", "Provider not found", 404));
        return Ok(ApiResponse<ProviderDetailDto>.Ok(dto));
    }
}
