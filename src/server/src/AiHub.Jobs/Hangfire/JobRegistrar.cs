using Hangfire;

namespace AiHub.Jobs.Hangfire;

/// <summary>
/// Registers recurring background jobs. The queues start empty (Phase 0) but the
/// infrastructure is wired so Phase 6 automation can plug in workers without restructuring.
/// Jobs map to IDEA §39 (ingestion), §13 (change detection), §14 (alerts), §54 (RSS),
/// §22 (benchmark processing).
/// </summary>
public interface IJobRegistrar
{
    void RegisterRecurringJobs();
}

public class JobRegistrar : IJobRegistrar
{
    public void RegisterRecurringJobs()
    {
        // Empty queues for Phase 0 — placeholders for Phase 6 workers.
        // Example shape (commented to avoid referencing not-yet-built workers):
        //
        // RecurringJob.AddOrUpdate<ChangeDetectionJob>(
        //     "change-detection",
        //     j => j.RunAsync(),
        //     Cron.Hourly);
        //
        // RecurringJob.AddOrUpdate<IngestionJob>("ingestion", j => j.RunAsync(), Cron.Daily);
        // RecurringJob.AddOrUpdate<NotificationDispatchJob>("notifications", j => j.RunAsync(), Cron.Minutely);
        // RecurringJob.AddOrUpdate<RssFeedJob>("rss", j => j.RunAsync(), Cron.Hourly);

        // No-op for now. Note: the §10 provider-verification job registers
        // itself in Program.cs (its type lives in AiHub.Api, which this
        // project cannot reference) when Verification:Enabled is set.
    }
}
