using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A catalogued capability (IDEA §9 Capability). ModelCapability joins to Model with a level.
/// </summary>
public class Capability : BaseEntity
{
    public required string Name { get; set; }

    public string? Description { get; set; }

    public ICollection<ModelCapability> ModelCapabilities { get; set; } = new List<ModelCapability>();
}
