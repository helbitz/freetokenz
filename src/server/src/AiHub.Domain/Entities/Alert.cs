using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A configured alert condition (IDEA §14, §62).
/// </summary>
public class Alert : BaseEntity
{
    public Guid UserId { get; set; }

    public required string Condition { get; set; }
    // e.g. "ModelBecomesFree", "ProviderReducesFreeQuota", "CheaperProviderAppears", "ModelAvailableInApi"

    public Guid? ModelId { get; set; }

    public Guid? ProviderId { get; set; }

    public bool EmailEnabled { get; set; } = true;

    public bool BrowserEnabled { get; set; } = true;

    public bool DiscordEnabled { get; set; }

    public bool TelegramEnabled { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime? LastTriggeredUtc { get; set; }

    public User User { get; set; } = null!;
    public Model? Model { get; set; }
    public Provider? Provider { get; set; }
}
