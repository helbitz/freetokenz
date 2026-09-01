namespace AiHub.Shared.Dtos;

// Hardware (IDEA §23)
public class HardwareSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Manufacturer { get; set; }
    public string? Kind { get; set; } // GPU, NPU, CPU, AppleSilicon
    public double? VramGb { get; set; }
    public double? MemoryBandwidthGbps { get; set; }
    public string? Architecture { get; set; }
    public bool SupportsFp16 { get; set; }
    public bool SupportsBf16 { get; set; }
    public bool SupportsTensor { get; set; }
    public decimal? ApproxPriceUsd { get; set; }
    public DateTime? PriceVerifiedUtc { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

public class HardwareDetailDto : HardwareSummaryDto
{
    public double? TypicalPowerW { get; set; }
    public string? MultiGpuNotes { get; set; }
}

// Runtimes (IDEA §19)
public class RuntimeSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool SupportsWindows { get; set; }
    public bool SupportsLinux { get; set; }
    public bool SupportsMacos { get; set; }
    public bool SupportsNvidia { get; set; }
    public bool SupportsAmd { get; set; }
    public bool SupportsIntel { get; set; }
    public bool SupportsAppleSilicon { get; set; }
    public bool MultiGpu { get; set; }
    public bool ToolCalling { get; set; }
    public int InstallationDifficulty { get; set; }
    public string? GitHubUrl { get; set; }
    public string? DocsUrl { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

public class RuntimeDetailDto : RuntimeSummaryDto { }

// VRAM Calculator (IDEA §16, §17)
public class VramCalcResult
{
    public int ParameterCountB { get; set; }
    public int QuantizationBits { get; set; }
    public long ContextWindow { get; set; }
    public int NumGpus { get; set; }
    public bool CpuOffload { get; set; }
    public double WeightMemoryGb { get; set; }
    public double KvCacheGb { get; set; }
    public double RuntimeOverheadGb { get; set; }
    public double TotalVramGb { get; set; }
    public double RamGb { get; set; }
    public string? Confidence { get; set; }
}

public class CanRunResult
{
    public bool CanRun { get; set; }
    public string Label { get; set; } = string.Empty;
    public double RequiredVramGb { get; set; }
    public double AvailableVramGb { get; set; }
    public double TotalAvailableVramGb { get; set; }
    public int SafetyMarginPercent { get; set; }
    public string? Confidence { get; set; }
}