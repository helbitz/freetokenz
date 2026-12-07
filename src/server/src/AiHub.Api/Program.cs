using AiHub.Api;
using AiHub.Api.Middleware;
using AiHub.Api.Services;
using AiHub.Api.Services.Verification;
using AiHub.Domain;
using AiHub.Jobs.Hangfire;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication.Cookies;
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
builder.Services.AddScoped<AuthService>();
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
builder.Services.AddScoped<SeedService>();

// ---- §10 verification pipeline (skeleton): fetch → evidence → diff → review queue ----
builder.Services.AddSingleton<IEvidenceStore, FileEvidenceStore>();
builder.Services.AddScoped<VerificationService>();
builder.Services.AddScoped<ProviderVerificationJob>();
builder.Services.AddHttpClient<IProviderVerificationAdapter, OpenRouterAdapter>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(30);
    // Identify honestly; some CDNs block anonymous agents, some ban them silently.
    client.DefaultRequestHeaders.UserAgent.ParseAdd(
        builder.Configuration["Verification:UserAgent"]
        ?? "aihub-verification/1.0 (+https://freetokenz.dev/about/verification)");
});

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

// ---- Authentication: cookie sessions over the existing User entity (IDEA §63) ----
// HttpOnly + SameSite=Lax cookie; the SPA (localhost:4200) and API (:5000) share
// the localhost site, so the cookie rides same-site XHR without SameSite=None.
builder.Services
    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "aihub_session";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.ExpireTimeSpan = TimeSpan.FromDays(14);
        options.SlidingExpiration = true;
        // API behaviour: JSON 401/403, never an HTML login redirect.
        options.Events.OnRedirectToLogin = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Admin", policy => policy.RequireRole(CurrentUser.AdminRole));
});

// ---- CORS for Angular dev server ----
// AllowCredentials: session cookies must accompany dev cross-port requests.
// Safe because origins are pinned (no wildcard + credentials combination).
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDev", policy =>
        policy.WithOrigins("http://localhost:4200", "https://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

var app = builder.Build();

// ---- Seed data ----
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<SeedService>().SeedAsync();
}

// ---- Admin bootstrap (Auth__AdminEmail / Auth__AdminPassword env vars; no-op when unset) ----
using (var scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<AuthService>().BootstrapAdminAsync(app.Configuration);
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
app.UseAuthentication();
app.UseAuthorization();

// Hangfire dashboard: Development only (jobs are not yet wired) and admins only.
if (app.Environment.IsDevelopment())
{
    app.MapHangfireDashboard("/hangfire").RequireAuthorization("Admin");
}

// SignalR alert hub
app.MapHub<AlertHub>(builder.Configuration["SignalR:HubPath"] ?? "/hubs/alerts");

app.MapControllers();

// Register background jobs
using (var scope = app.Services.CreateScope())
{
    var registrar = scope.ServiceProvider.GetRequiredService<IJobRegistrar>();
    registrar.RegisterRecurringJobs();
}

// §10 verification pipeline — opt-in (Verification:Enabled) until adapter
// accuracy is proven; runs every 6h by default, staggered off the hour.
if (app.Configuration.GetValue("Verification:Enabled", false))
{
    RecurringJob.AddOrUpdate<ProviderVerificationJob>(
        "provider-verification",
        job => job.RunAsync(CancellationToken.None),
        app.Configuration["Verification:Cron"] ?? "23 */6 * * *");
}

app.Run();

public partial class Program { }
