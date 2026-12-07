namespace AiHub.Api.Services.Verification;

/// <summary>
/// Hangfire entry point for the §10 verification pipeline. One run cycles every
/// registered <see cref="IProviderVerificationAdapter"/>; adapters are isolated
/// so one provider outage never fails the batch (and never triggers Hangfire
/// retries — expected failures are logged and skipped, cron provides the
/// next attempt).
/// </summary>
public sealed class ProviderVerificationJob
{
    private readonly IEnumerable<IProviderVerificationAdapter> _adapters;
    private readonly VerificationService _service;
    private readonly ILogger<ProviderVerificationJob> _logger;

    public ProviderVerificationJob(
        IEnumerable<IProviderVerificationAdapter> adapters,
        VerificationService service,
        ILogger<ProviderVerificationJob> logger)
    {
        _adapters = adapters;
        _service = service;
        _logger = logger;
    }

    public async Task RunAsync(CancellationToken ct)
    {
        foreach (var adapter in _adapters)
        {
            try
            {
                var summary = await _service.RunAdapterAsync(adapter, ct);
                _logger.LogInformation(
                    "Verification run {Adapter}: {Compared} models compared, {Diffs} diffs, {Queued} queued",
                    summary.Adapter, summary.ModelsCompared, summary.DiffsFound, summary.NewCandidates);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested)
            {
                throw; // shutdown
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Verification adapter {Adapter} failed; continuing batch", adapter.AdapterId);
            }
        }
    }
}
