using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A quantization format availability for a model (IDEA §9, §17, §19).
/// Joined to Model via ModelQuantization with estimated memory requirements.
/// </summary>
public class Quantization : BaseEntity
{
    public required string Name { get; set; }

    public string? Format { get; set; } // GGUF, GPTQ, AWQ, EXL2, MLX

    public ICollection<ModelQuantization> ModelQuantizations { get; set; } = new List<ModelQuantization>();
}
