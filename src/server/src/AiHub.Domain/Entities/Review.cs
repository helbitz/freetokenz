using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A structured user review (IDEA §30). Collects scores rather than only stars.
/// </summary>
public class Review : BaseEntity
{
    public Guid? UserId { get; set; }

    public Guid? ModelId { get; set; }

    public Guid? ProviderId { get; set; }

    public Guid? ToolId { get; set; }

    public Guid? AgentId { get; set; }

    public Guid? RuntimeId { get; set; }

    public double? ModelQuality { get; set; } // 0-10
    public double? Coding { get; set; }
    public double? Reasoning { get; set; }
    public double? Speed { get; set; }
    public double? Reliability { get; set; }

    public bool WouldRecommend { get; set; }

    public string? HardwareText { get; set; }

    public string? ProviderText { get; set; }

    public string? RuntimeText { get; set; }

    public DateOnly? DateTested { get; set; }

    public string? Body { get; set; }

    public User? User { get; set; }
    public Model? Model { get; set; }
    public Provider? Provider { get; set; }
    public Tool? Tool { get; set; }
    public Agent? Agent { get; set; }
    public Runtime? Runtime { get; set; }
}
