using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A local inference runtime (IDEA §19): llama.cpp, Ollama, LM Studio, vLLM, MLX, etc.
/// </summary>
public class Runtime : BaseEntity
{
    public required string Slug { get; set; }

    public required string Name { get; set; }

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

    /// <summary>1-5 installation difficulty (higher = harder).</summary>
    public int InstallationDifficulty { get; set; } = 1;

    public string? GitHubUrl { get; set; }

    public string? DocsUrl { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<ModelRuntime> ModelRuntimes { get; set; } = new List<ModelRuntime>();
}
