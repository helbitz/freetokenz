using AiHub.Api.Services;
using AiHub.Domain;
using AiHub.Jobs.Hangfire;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// ---- Configuration ----
var connectionString = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Database=aihub;Username=aihub;Password=aihub_dev_local";

// ---- EF Core (single source of truth: AiHub.Domain) ----
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

// ---- Hangfire (background jobs: change detection, ingestion, notifications, RSS) ----
var hangfireConn = builder.Configuration["Hangfire:ConnectionString"]
    ?? "Host=localhost;Database=aihub_hangfire;Username=aihub;Password=aihub_dev_local";
builder.Services.AddHangfire(config =>
    config.UseSimpleAssemblyNameTypeSerializer()
          .UseRecommendedSerializerSettings()
          .UsePostgreSqlStorage(c => c.UseNpgsqlConnection(hangfireConn)));
builder.Services.AddHangfireServer();
builder.Services.AddTransient<IJobRegistrar, JobRegistrar>();

// ---- SignalR (real-time alert delivery, §14/§62) ----
builder.Services.AddSignalR();

// ---- MVC / Controllers ----
builder.Services.AddScoped<ProviderService>();
builder.Services.AddScoped<ModelService>();
builder.Services.AddScoped<FreeOfferService>();
builder.Services.AddScoped<PricingService>();
builder.Services.AddScoped<ChangeEventService>();
builder.Services.AddScoped<HomeSnapshotService>();
builder.Services.AddScoped<SearchService>();
builder.Services.AddScoped<HardwareService>();
builder.Services.AddScoped<RuntimeService>();
builder.Services.AddScoped<VramCalculatorService>();
builder.Services.AddScoped<NewsService>();
builder.Services.AddScoped<TutorialService>();
builder.Services.AddScoped<WikiGlossaryService>();
builder.Services.AddScoped<CommunityService>();
builder.Services.AddScoped<IngestionService>();
builder.Services.AddScoped<DetectionService>();
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<RecommendationService>();

// ---- Phase 7: Public API + Auth/RateLimit ----
builder.Services.AddSingleton<IApiKeyStore, InMemoryApiKeyStore>();
builder.Services.AddSingleton<RateLimiterService>();
builder.Services.AddScoped<PublicApiEnforcer>();
builder.Services.AddScoped<ApiKeyAuthService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddControllers();

// ---- OpenAPI / NSwag (Phase 0.8: TS client generation source) ----
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();

// ---- CORS for Angular dev server ----
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDev", policy =>
        policy.WithOrigins("http://localhost:4200", "https://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

// ---- Seed data (idempotent, runs once in Development) ----
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<SeedService>().SeedAsync();
}

// ---- Pipeline ----
app.UseCors("AngularDev");

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    // NSwag Swagger UI (serves the spec consumed by the TS generator)
    app.UseOpenApi();
    app.UseSwaggerUi();
}

// Hangfire dashboard
app.MapHangfireDashboard("/hangfire").AllowAnonymous();

// SignalR alert hub
app.MapHub<AlertHub>(builder.Configuration["SignalR:HubPath"] ?? "/hubs/alerts");

app.MapControllers();

// Register background jobs (initially empty queues, §39/§13/§14/§54)
using (var scope = app.Services.CreateScope())
{
    var registrar = scope.ServiceProvider.GetRequiredService<IJobRegistrar>();
    registrar.RegisterRecurringJobs();
}

app.Run();

public partial class Program { }
