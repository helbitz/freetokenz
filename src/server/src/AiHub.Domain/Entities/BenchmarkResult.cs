using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// An official/synth benchmark score for a model on a benchmark (IDEA §22).
/// </summary>
public class BenchmarkResult : BaseEntity
{
    public Guid BenchmarkId { get; set; }

    public Guid ModelId { get; set; }

    public double? Score { get; set; }

    public string? Unit { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Verified;

    public DateTime? LastVerifiedUtc { get; set; }

    public Benchmark Benchmark { get; set; } = null!;
    public Model Model { get; set; } = null!;
    public ICollection<Source> Sources { get; set; } = new List<Source>();
}
