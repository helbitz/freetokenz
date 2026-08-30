using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Junction: model ↔ runtime (IDEA §19).
/// </summary>
public class ModelRuntime : BaseEntity
{
    public Guid ModelId { get; set; }

    public Guid RuntimeId { get; set; }

    public Guid? ModelFormatId { get; set; }

    public bool IsSupported { get; set; } = true;

    public Model Model { get; set; } = null!;
    public Runtime Runtime { get; set; } = null!;
    public ModelFormat? ModelFormat { get; set; }
}
