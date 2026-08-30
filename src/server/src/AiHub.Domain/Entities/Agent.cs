using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// An AI agent listing (IDEA §21). Separate directory from tools.
/// </summary>
public class Agent : BaseEntity
{
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Category { get; set; } // Coding, Browser, Research, Autonomous, MultiAgent, Local, Workflow

    public bool SupportsLocalModels { get; set; }

    public bool SupportsCloudModels { get; set; }

    public bool SupportsToolCalling { get; set; }

    public bool SupportsBrowserControl { get; set; }

    public bool SupportsShellAccess { get; set; }

    public bool SupportsFileAccess { get; set; }

    public bool SupportsMultiAgent { get; set; }

    public bool SupportsMcp { get; set; }

    public bool SupportsMemory { get; set; }

    public bool SupportsRag { get; set; }

    public bool RequiresHumanApproval { get; set; }

    public bool IsOpenSource { get; set; }

    public string? License { get; set; }

    public bool HasSafetyNote { get; set; }

    public double? CommunityRating { get; set; }

    public ConfidenceLevel Confidence { get; set; } = ConfidenceLevel.Unknown;

    public ICollection<Review> Reviews { get; set; } = new List<Review>();
}
