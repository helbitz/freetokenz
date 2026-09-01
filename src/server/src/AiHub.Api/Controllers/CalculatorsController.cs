using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

[ApiController]
[Route("api/calculators")]
[Tags("Calculators")]
public class CalculatorsController : ControllerBase
{
    private readonly VramCalculatorService _calculator;

    public CalculatorsController(VramCalculatorService calculator) => _calculator = calculator;

    [HttpGet("vram")]
    [ProducesResponseType(typeof(ApiResponse<VramCalcResult>), 200)]
    public async Task<ActionResult<ApiResponse<VramCalcResult>>> Vram(
        [FromQuery] int parametersB,
        [FromQuery] int quantizationBits,
        [FromQuery] long contextWindow = 32768,
        [FromQuery] int numGpus = 1,
        [FromQuery] bool cpuOffload = false)
    {
        var result = _calculator.Calculate(parametersB, quantizationBits, contextWindow, numGpus, cpuOffload);
        return Ok(ApiResponse<VramCalcResult>.Ok(result));
    }

    [HttpGet("can-run")]
    [ProducesResponseType(typeof(ApiResponse<CanRunResult>), 200)]
    public async Task<ActionResult<ApiResponse<CanRunResult>>> CanRun(
        [FromQuery] double availableVramGb,
        [FromQuery] double requiredVramGb,
        [FromQuery] int numGpus = 1)
    {
        var result = _calculator.CanRun(availableVramGb, requiredVramGb, numGpus);
        return Ok(ApiResponse<CanRunResult>.Ok(result));
    }
}