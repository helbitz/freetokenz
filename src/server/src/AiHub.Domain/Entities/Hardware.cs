using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Hardware useful for AI inference (IDEA §23): GPU, Apple Silicon, CPU, NPU.
/// </summary>
public class Hardware : BaseEntity
{
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Manufacturer { get; set; }

    public string? Kind { get; set; } // GPU, NPU, CPU, AppleSilicon

    public double? VramGb { get; set; }

    public double? MemoryBandwidthGbps { get; set; }

    public string? Architecture { get; set; }

    public bool SupportsFp16 { get; set; }

    public bool SupportsBf16 { get; set; }

    public bool SupportsTensor { get; set; }

    public double? TypicalPowerW { get; set; }

    public string? MultiGpuNotes { get; set; }

    /// <summary>Approximate street price in USD (timestamped because it changes, IDEA §23).</summary>
    public decimal? ApproxPriceUsd { get; set; }

    public DateTime? PriceVerifiedUtc { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<UserHardwareProfile> UserProfiles { get; set; } = new List<UserHardwareProfile>();
    public ICollection<CommunityBenchmark> CommunityBenchmarks { get; set; } = new List<CommunityBenchmark>();
}
