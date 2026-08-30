using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A published/official benchmark definition (IDEA §22 official benchmarks).
/// </summary>
public class Benchmark : BaseEntity
{
    public required string Name { get; set; }

    public string? Description { get; set; }

    public ICollection<BenchmarkResult> Results { get; set; } = new List<BenchmarkResult>();
}
