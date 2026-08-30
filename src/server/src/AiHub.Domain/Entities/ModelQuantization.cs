using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Junction: model ↔ quantization with estimated memory (IDEA §9, §16 "Can I Run It?").
/// All memory figures are ESTIMATES and must be presented with confidence labels (IDEA §4.2, §16).
/// </summary>
public class ModelQuantization : BaseEntity
{
    public Guid ModelId { get; set; }

    public Guid QuantizationId { get; set; }

    /// <summary>Bits per weight, e.g. 4 for Q4_K_M.</summary>
    public int? BitsPerWeight { get; set; }

    /// <summary>Estimated weight memory in GB.</summary>
    public double? EstimatedWeightMemoryGb { get; set; }

    /// <summary>Recommended/estimated total VRAM in GB.</summary>
    public double? EstimatedVramGb { get; set; }

    /// <summary>Estimated RAM in GB.</summary>
    public double? EstimatedRamGb { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Estimated;

    public Model Model { get; set; } = null!;
    public Quantization Quantization { get; set; } = null!;
}
