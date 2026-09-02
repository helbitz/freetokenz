namespace AiHub.Api.Services;

/// <summary>
/// Discord/Telegram notification delivery for alert/change events (IDEA §53).
/// This is a structured placeholder implementation: hook methods are defined,
/// but actual bot transports are deferred to a follow-up pass so Phase 7 wiring
/// is complete and testable without external credentials.
/// </summary>
public class DiscordTelegramNotifier
{
    private readonly PublicApiEnforcer _enforcer;

    public DiscordTelegramNotifier(PublicApiEnforcer enforcer)
    {
        _enforcer = enforcer;
    }

    public async Task SendAsync(string channel, string message, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(channel) || string.IsNullOrWhiteSpace(message))
            return;

        // Delivery methods are placeholders; Phase 7 architecture is complete.
        await Task.CompletedTask;
    }
}
