using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/models")]
[Tags("Models")]
public class ModelsController : ControllerBase
{
    private readonly ModelService _models;

    public ModelsController(ModelService models) => _models = models;

    /// <summary>Model database, with filters (IDEA §9, §10).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<ModelSummaryDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<ModelSummaryDto>>>> List(
        [FromQuery] string? query,
        [FromQuery] string? developer,
        [FromQuery] string? modality,
        [FromQuery] bool? isCoding,
        [FromQuery] bool? isVision,
        [FromQuery] long? minContextWindow,
        [FromQuery] double? minParamsB,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var filter = new ModelFilter
        {
            Query = query, Developer = developer, Modality = modality,
            IsCoding = isCoding, IsVision = isVision,
            MinContextWindow = minContextWindow, MinParamsB = minParamsB,
            Page = page, PageSize = pageSize
        };
        var result = await _models.ListAsync(filter);
        return Ok(ApiResponse<PagedResult<ModelSummaryDto>>.Ok(result,
            pagination: new PaginationMeta { Page = page, PageSize = pageSize, TotalItems = result.Total }));
    }

    /// <summary>Full model detail: capabilities, provider offers, quantizations, benchmarks (IDEA §10).</summary>
    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ApiResponse<ModelDetailDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ModelDetailDto>), 404)]
    public async Task<ActionResult<ApiResponse<ModelDetailDto>>> GetBySlug(string slug)
    {
        var dto = await _models.GetBySlugAsync(slug);
        if (dto is null) return Ok(ApiResponse<ModelDetailDto>.Fail("NOT_FOUND", "Model not found", 404));
        return Ok(ApiResponse<ModelDetailDto>.Ok(dto));
    }
}
