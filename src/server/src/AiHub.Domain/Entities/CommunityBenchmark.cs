using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A community-submitted benchmark (IDEA §22). Clearly labeled community-generated.
/// </summary>
public class CommunityBenchmark : BaseEntity
{
    public Guid ModelId { get; set; }

    public Guid? HardwareId { get; set; }

    public Guid? QuantizationId { get; set; }

    public Guid? RuntimeId { get; set; }

    public string? HardwareText { get; set; }

    public string? QuantizationText { get; set; }

    public string? RuntimeText { get; set; }

    public string? ModelVersionText { get; set; }

    public long? ContextLength { get; set; }

    public int? BatchSize { get; set; }

    public string? PromptEvaluation { get; set; }

    /// <summary>Tokens/sec generation speed.</summary>
    public double? TokensPerSecond { get; set; }

    /// <summary>Prompt processing speed (tokens/sec).</summary>
    public double? PromptProcessingSpeed { get; set; }

    /// <summary>Time to first token in ms.</summary>
    public double? TimeToFirstTokenMs { get; set; }

    /// <summary>Submitter trust score 0-100 (IDEA §64).</summary>
    public int? TrustScore { get; set; }

    public bool IsApproved { get; set; }

    public DateTime SubmittedAtUtc { get; set; } = DateTime.UtcNow;

    public Model Model { get; set; } = null!;
    public Hardware? Hardware { get; set; }
    public Quantization? Quantization { get; set; }
    public Runtime? Runtime { get; set; }
}
