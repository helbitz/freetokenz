using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/search")]
[Tags("Search")]
public class SearchController : ControllerBase
{
    private readonly SearchService _search;
    public SearchController(SearchService search) => _search = search;

    /// <summary>Global search across Models with faceted filters (§33, §7.2).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<SearchResultDto>>), 200)]
    public async Task<ActionResult<ApiResponse<PagedResult<SearchResultDto>>>> Search(
        [FromQuery] string? query,
        [FromQuery] string? naturalLanguage,
        [FromQuery] string? provider,
        [FromQuery] long? minContext,
        [FromQuery] bool? hasApi,
        [FromQuery] bool? hasToolCalling,
        [FromQuery] bool? hasVision,
        [FromQuery] int? minFreeRequestsPerDay,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var filter = new SearchFilter
        {
            Query = query,
            NaturalLanguage = naturalLanguage,
            Provider = provider,
            MinContext = minContext,
            HasApi = hasApi == true,
            HasToolCalling = hasToolCalling == true,
            HasVision = hasVision == true,
            MinFreeRequestsPerDay = minFreeRequestsPerDay,
            Page = page,
            PageSize = pageSize
        };
        var result = await _search.SearchAsync(filter);
        return ApiResponse<PagedResult<SearchResultDto>>.Ok(result);
    }
}
