using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A model format availability (IDEA §19, §37 ModelFormat).
/// </summary>
public class ModelFormat : BaseEntity
{
    public required string Name { get; set; }

    public ICollection<ModelRuntime> ModelRuntimes { get; set; } = new List<ModelRuntime>();
}
