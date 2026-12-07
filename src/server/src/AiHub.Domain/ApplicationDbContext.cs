using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Domain;

/// <summary>
/// EF Core application database context — the single source of truth for the
/// normalized data model (IDEA §37). Angular types derive from the API which
/// reads from this context (via NSwag, Phase 0.8).
/// </summary>
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // ---- Core ----
    public DbSet<Provider> Providers => Set<Provider>();
    public DbSet<Model> Models => Set<Model>();
    public DbSet<ModelVersion> ModelVersions => Set<ModelVersion>();
    public DbSet<ProviderModel> ProviderModels => Set<ProviderModel>();
    public DbSet<FreeOffer> FreeOffers => Set<FreeOffer>();
    public DbSet<PricingPlan> PricingPlans => Set<PricingPlan>();
    public DbSet<FreeTierSnapshot> FreeTierSnapshots => Set<FreeTierSnapshot>();
    public DbSet<PricingSnapshot> PricingSnapshots => Set<PricingSnapshot>();

    // ---- Capability / Local ----
    public DbSet<Capability> Capabilities => Set<Capability>();
    public DbSet<ModelCapability> ModelCapabilities => Set<ModelCapability>();
    public DbSet<Quantization> Quantizations => Set<Quantization>();
    public DbSet<ModelQuantization> ModelQuantizations => Set<ModelQuantization>();
    public DbSet<ModelFormat> ModelFormats => Set<ModelFormat>();
    public DbSet<Runtime> Runtimes => Set<Runtime>();
    public DbSet<ModelRuntime> ModelRuntimes => Set<ModelRuntime>();

    // ---- Hardware / Benchmarks ----
    public DbSet<Hardware> Hardware => Set<Hardware>();
    public DbSet<Benchmark> Benchmarks => Set<Benchmark>();
    public DbSet<BenchmarkResult> BenchmarkResults => Set<BenchmarkResult>();
    public DbSet<CommunityBenchmark> CommunityBenchmarks => Set<CommunityBenchmark>();

    // ---- Content ----
    public DbSet<Tutorial> Tutorials => Set<Tutorial>();
    public DbSet<NewsArticle> NewsArticles => Set<NewsArticle>();
    public DbSet<Tool> Tools => Set<Tool>();
    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<Review> Reviews => Set<Review>();

    // ---- Users / Community ----
    public DbSet<User> Users => Set<User>();
    public DbSet<UserHardwareProfile> UserHardwareProfiles => Set<UserHardwareProfile>();
    public DbSet<Watchlist> Watchlists => Set<Watchlist>();
    public DbSet<Alert> Alerts => Set<Alert>();
    public DbSet<ForumCategory> ForumCategories => Set<ForumCategory>();
    public DbSet<ForumThread> ForumThreads => Set<ForumThread>();
    public DbSet<ForumPost> ForumPosts => Set<ForumPost>();
    public DbSet<ChangeEvent> ChangeEvents => Set<ChangeEvent>();
    public DbSet<Source> Sources => Set<Source>();
    public DbSet<WikiEntry> WikiEntries => Set<WikiEntry>();
    public DbSet<CandidateChange> CandidateChanges => Set<CandidateChange>();
    // NOTE: FreshnessSummary (IDEA §40) is a computed projection returned as
    // FreshnessSummaryDto by DetectionService — intentionally NOT mapped.
    // It previously sat here as a keyless phantom DbSet, which EF silently
    // refuses to migrate and caused schema drift.
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Report> Reports => Set<Report>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        ConfigureKeys(modelBuilder);
        ConfigureRelationships(modelBuilder);
        ConfigureIndexes(modelBuilder);
        ConfigureEnums(modelBuilder);
    }

    private static void ConfigureKeys(ModelBuilder modelBuilder)
    {
        // Slugs are natural unique keys used in URLs (IDEA §49).
        modelBuilder.Entity<Provider>().HasIndex(p => p.Slug).IsUnique();
        modelBuilder.Entity<Model>().HasIndex(m => m.Slug).IsUnique();
        modelBuilder.Entity<Runtime>().HasIndex(r => r.Slug).IsUnique();
        modelBuilder.Entity<Hardware>().HasIndex(h => h.Slug).IsUnique();
        modelBuilder.Entity<Tutorial>().HasIndex(t => t.Slug).IsUnique();
        modelBuilder.Entity<NewsArticle>().HasIndex(n => n.Slug).IsUnique();
        modelBuilder.Entity<Tool>().HasIndex(t => t.Slug).IsUnique();
        modelBuilder.Entity<Agent>().HasIndex(a => a.Slug).IsUnique();
        modelBuilder.Entity<ForumCategory>().HasIndex(f => f.Slug).IsUnique();
        modelBuilder.Entity<WikiEntry>().HasIndex(w => w.Slug).IsUnique();
        // Emails are stored normalized (lower-case); unique registration is enforced in the DB.
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
    }

    private static void ConfigureRelationships(ModelBuilder modelBuilder)
    {
        // ProviderModel
        modelBuilder.Entity<ProviderModel>()
            .HasOne(pm => pm.Provider)
            .WithMany(p => p.ProviderModels)
            .HasForeignKey(pm => pm.ProviderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ProviderModel>()
            .HasOne(pm => pm.Model)
            .WithMany(m => m.ProviderModels)
            .HasForeignKey(pm => pm.ModelId)
            .OnDelete(DeleteBehavior.Cascade);

        // FreeOffer → ProviderModel
        modelBuilder.Entity<FreeOffer>()
            .HasOne(fo => fo.ProviderModel)
            .WithMany(pm => pm.FreeOffers)
            .HasForeignKey(fo => fo.ProviderModelId)
            .OnDelete(DeleteBehavior.Cascade);

        // PricingPlan → ProviderModel
        modelBuilder.Entity<PricingPlan>()
            .HasOne(pp => pp.ProviderModel)
            .WithMany(pm => pm.PricingPlans)
            .HasForeignKey(pp => pp.ProviderModelId)
            .OnDelete(DeleteBehavior.Cascade);

        // ModelVersion → Model
        modelBuilder.Entity<ModelVersion>()
            .HasOne(mv => mv.Model)
            .WithMany(m => m.Versions)
            .HasForeignKey(mv => mv.ModelId)
            .OnDelete(DeleteBehavior.Cascade);

        // ModelCapability
        modelBuilder.Entity<ModelCapability>()
            .HasOne(mc => mc.Model)
            .WithMany(m => m.Capabilities)
            .HasForeignKey(mc => mc.ModelId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ModelCapability>()
            .HasOne(mc => mc.Capability)
            .WithMany(c => c.ModelCapabilities)
            .HasForeignKey(mc => mc.CapabilityId)
            .OnDelete(DeleteBehavior.Cascade);

        // ModelQuantization
        modelBuilder.Entity<ModelQuantization>()
            .HasOne(mq => mq.Model)
            .WithMany(m => m.Quantizations)
            .HasForeignKey(mq => mq.ModelId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ModelQuantization>()
            .HasOne(mq => mq.Quantization)
            .WithMany(q => q.ModelQuantizations)
            .HasForeignKey(mq => mq.QuantizationId)
            .OnDelete(DeleteBehavior.Cascade);

        // ModelRuntime
        modelBuilder.Entity<ModelRuntime>()
            .HasOne(mr => mr.Model)
            .WithMany(m => m.Runtimes)
            .HasForeignKey(mr => mr.ModelId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ModelRuntime>()
            .HasOne(mr => mr.Runtime)
            .WithMany(r => r.ModelRuntimes)
            .HasForeignKey(mr => mr.RuntimeId)
            .OnDelete(DeleteBehavior.Cascade);

        // BenchmarkResult
        modelBuilder.Entity<BenchmarkResult>()
            .HasOne(br => br.Model)
            .WithMany(m => m.BenchmarkResults)
            .HasForeignKey(br => br.ModelId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<BenchmarkResult>()
            .HasOne(br => br.Benchmark)
            .WithMany(b => b.Results)
            .HasForeignKey(br => br.BenchmarkId)
            .OnDelete(DeleteBehavior.Cascade);

        // CommunityBenchmark
        modelBuilder.Entity<CommunityBenchmark>()
            .HasOne(cb => cb.Model)
            .WithMany(m => m.CommunityBenchmarks)
            .HasForeignKey(cb => cb.ModelId)
            .OnDelete(DeleteBehavior.Cascade);

        // ChangeEvent
        modelBuilder.Entity<ChangeEvent>()
            .HasOne(ce => ce.Model)
            .WithMany(m => m.ChangeEvents)
            .HasForeignKey(ce => ce.ModelId)
            .OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<ChangeEvent>()
            .HasOne(ce => ce.Provider)
            .WithMany(p => p.ChangeEvents)
            .HasForeignKey(ce => ce.ProviderId)
            .OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<ChangeEvent>()
            .HasOne(ce => ce.FreeOffer)
            .WithMany(fo => fo.ChangeEvents)
            .HasForeignKey(ce => ce.FreeOfferId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ChangeEvent>()
            .HasOne(ce => ce.PricingPlan)
            .WithMany(pp => pp.ChangeEvents)
            .HasForeignKey(ce => ce.PricingPlanId)
            .OnDelete(DeleteBehavior.Cascade);

        // User relationships
        modelBuilder.Entity<Watchlist>()
            .HasOne(w => w.User)
            .WithMany(u => u.Watchlists)
            .HasForeignKey(w => w.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Alert>()
            .HasOne(a => a.User)
            .WithMany(u => u.Alerts)
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Forum
        modelBuilder.Entity<ForumThread>()
            .HasOne(ft => ft.ForumCategory)
            .WithMany(fc => fc.Threads)
            .HasForeignKey(ft => ft.ForumCategoryId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ForumPost>()
            .HasOne(fp => fp.ForumThread)
            .WithMany(ft => ft.Posts)
            .HasForeignKey(fp => fp.ForumThreadId)
            .OnDelete(DeleteBehavior.Cascade);

        // Snapshots
        modelBuilder.Entity<FreeTierSnapshot>()
            .HasOne(s => s.FreeOffer)
            .WithMany(fo => fo.Snapshots)
            .HasForeignKey(s => s.FreeOfferId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<PricingSnapshot>()
            .HasOne(s => s.PricingPlan)
            .WithMany(pp => pp.Snapshots)
            .HasForeignKey(s => s.PricingPlanId)
            .OnDelete(DeleteBehavior.Cascade);
    }

    private static void ConfigureIndexes(ModelBuilder modelBuilder)
    {
        // Performance: search/filter columns (IDEA §47)
        modelBuilder.Entity<Model>().HasIndex(m => m.Name);
        modelBuilder.Entity<Model>().HasIndex(m => m.Modalities);
        modelBuilder.Entity<Model>().HasIndex(m => m.ContextWindow);
        modelBuilder.Entity<Model>().HasIndex(m => m.LastVerifiedUtc);

        modelBuilder.Entity<Provider>().HasIndex(p => p.Name);
        modelBuilder.Entity<Provider>().HasIndex(p => p.LastVerifiedUtc);

        modelBuilder.Entity<FreeOffer>()
            .HasIndex(fo => new { fo.AccessType, fo.LastVerifiedUtc });
        modelBuilder.Entity<FreeOffer>().HasIndex(fo => fo.Confidence);

        modelBuilder.Entity<PricingPlan>().HasIndex(pp => pp.InputCostPerM);
        modelBuilder.Entity<PricingPlan>().HasIndex(pp => pp.OutputCostPerM);

        modelBuilder.Entity<ChangeEvent>().HasIndex(ce => ce.OccurredAtUtc);
        modelBuilder.Entity<ChangeEvent>().HasIndex(ce => ce.ChangeType);

        modelBuilder.Entity<Source>().HasIndex(s => s.Type);
        modelBuilder.Entity<Source>().HasIndex(s => s.Url);

        modelBuilder.Entity<CommunityBenchmark>().HasIndex(cb => cb.IsApproved);
        modelBuilder.Entity<NewsArticle>().HasIndex(n => n.Category);
        modelBuilder.Entity<NewsArticle>().HasIndex(n => n.PublishedDate);
        modelBuilder.Entity<WikiEntry>().HasIndex(w => w.Term);
        modelBuilder.Entity<WikiEntry>().HasIndex(w => w.Category);
        modelBuilder.Entity<CandidateChange>().HasIndex(c => c.Status);
        modelBuilder.Entity<CandidateChange>().HasIndex(c => c.DetectedAtUtc);
    }

    private static void ConfigureEnums(ModelBuilder modelBuilder)
    {
        // Store enums as strings for readability + migrations safety
        modelBuilder.Entity<FreeOffer>().Property(fo => fo.AccessType).HasConversion<string>();
        modelBuilder.Entity<FreeOffer>().Property(fo => fo.SignupRequirement).HasConversion<string>();
        modelBuilder.Entity<FreeOffer>().Property(fo => fo.Confidence).HasConversion<string>();
        modelBuilder.Entity<Model>().Property(m => m.Confidence).HasConversion<string>();
        modelBuilder.Entity<Provider>().Property(p => p.Confidence).HasConversion<string>();
        modelBuilder.Entity<ProviderModel>().Property(pm => pm.Confidence).HasConversion<string>();
        modelBuilder.Entity<PricingPlan>().Property(pp => pp.Confidence).HasConversion<string>();
        modelBuilder.Entity<Source>().Property(s => s.Type).HasConversion<string>();
        modelBuilder.Entity<Source>().Property(s => s.Confidence).HasConversion<string>();
        modelBuilder.Entity<ChangeEvent>().Property(ce => ce.ChangeType).HasConversion<string>();
        modelBuilder.Entity<ChangeEvent>().Property(ce => ce.Confidence).HasConversion<string>();
        modelBuilder.Entity<ModelVersion>().Property(mv => mv.Confidence).HasConversion<string>();
        modelBuilder.Entity<BenchmarkResult>().Property(br => br.Confidence).HasConversion<string>();
        modelBuilder.Entity<Tool>().Property(t => t.Confidence).HasConversion<string>();
        modelBuilder.Entity<Agent>().Property(a => a.Confidence).HasConversion<string>();
        modelBuilder.Entity<Runtime>().Property(r => r.Confidence).HasConversion<string>();
        modelBuilder.Entity<Hardware>().Property(h => h.Confidence).HasConversion<string>();
        modelBuilder.Entity<Tutorial>().Property(t => t.Confidence).HasConversion<string>();
    }
}
