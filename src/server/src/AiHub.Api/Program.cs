using AiHub.Api.Middleware;
using AiHub.Api.Services;
using AiHub.Domain;
using AiHub.Jobs.Hangfire;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// ---- Configuration ----
var connectionString = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Database=aihub;Username=aihub;Password=aihub_dev_local";

// ---- EF Core (single source of truth: AiHub.Domain) ----
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

// ---- Redis cache (IDEA §47) ----
var redisConn = builder.Configuration.GetConnectionString("Redis")
    ?? "localhost:6379";
builder.Services.AddSingleton<IConnectionMultiplexer>(sp =>
    ConnectionMultiplexer.Connect(redisConn));
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = redisConn;
    options.InstanceName = "aihub:";
});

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

// ---- Security services (IDEA §63) ----
builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
builder.Services.AddSingleton<ICacheService, CacheService>();
builder.Services.AddSingleton<IValidationService, ValidationService>();
builder.Services.AddAntiforgery(options => options.HeaderName = "X-XSRF-TOKEN");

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

// ---- Response compression (IDEA §47) ----
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});
builder.Services.Configure<Microsoft.AspNetCore.ResponseCompression.BrotliCompressionProviderOptions>(options => options.Level = System.IO.Compression.CompressionLevel.Fastest);
builder.Services.Configure<Microsoft.AspNetCore.ResponseCompression.GzipCompressionProviderOptions>(options => options.Level = System.IO.Compression.CompressionLevel.Fastest);

// ---- OpenAPI / NSwag ----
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

// ---- Seed data ----
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<SeedService>().SeedAsync();
}

// ---- Pipeline ----
app.UseCors("AngularDev");
app.UseResponseCompression();
app.UseMiddleware<SecurityHeadersMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseOpenApi();
    app.UseSwaggerUi();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();

// Hangfire dashboard
app.MapHangfireDashboard("/hangfire").AllowAnonymous();

// SignalR alert hub
app.MapHub<AlertHub>(builder.Configuration["SignalR:HubPath"] ?? "/hubs/alerts");

app.MapControllers();

// Register background jobs
using (var scope = app.Services.CreateScope())
{
    var registrar = scope.ServiceProvider.GetRequiredService<IJobRegistrar>();
    registrar.RegisterRecurringJobs();
}

app.Run();

public partial class Program { }
