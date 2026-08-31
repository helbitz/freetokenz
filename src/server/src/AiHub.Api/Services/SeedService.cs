using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AiHub.Api.Services;

/// <summary>
/// Idempotent seed data for the Core Database (Phase 1.3).
/// Safe to run repeatedly — only inserts rows that don't already exist.
/// </summary>
public class SeedService
{
    private readonly ApplicationDbContext _db;

    public SeedService(ApplicationDbContext db) => _db = db;

    public async Task SeedAsync()
    {
        await SeedProvidersAsync();
        await _db.SaveChangesAsync();
        await SeedModelsAsync();
        await _db.SaveChangesAsync();
        await SeedFreeOffersAsync();
        await _db.SaveChangesAsync();
        await SeedPricingAsync();
        await _db.SaveChangesAsync();
        await SeedChangeEventsAsync();
        await _db.SaveChangesAsync();
    }

    private async Task SeedProvidersAsync()
    {
        if (await _db.Providers.AnyAsync()) return; // already seeded

        var providers = new[]
        {
            new Provider
            {
                Slug = "openai", Name = "OpenAI", Website = "https://openai.com",
                ApiBaseUrl = "https://api.openai.com/v1",
                FreeTierSummary = "GPT-4o-mini free tier available",
                ApiCompatible = true, OpenAiCompatible = true,
                ReliabilityScore = 95, Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-2),
                LogoStorageKey = "providers/openai.png",
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Provider
            {
                Slug = "anthropic", Name = "Anthropic", Website = "https://anthropic.com",
                ApiBaseUrl = "https://api.anthropic.com/v1",
                FreeTierSummary = "Claude Haiku free tier available",
                ApiCompatible = true, OpenAiCompatible = false,
                ReliabilityScore = 93, Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-3),
                LogoStorageKey = "providers/anthropic.png",
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Provider
            {
                Slug = "google", Name = "Google DeepMind", Website = "https://deepmind.google",
                ApiBaseUrl = "https://generativelanguage.googleapis.com/v1",
                FreeTierSummary = "Gemini Flash free tier available",
                ApiCompatible = true, OpenAiCompatible = false,
                ReliabilityScore = 94, Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-4),
                LogoStorageKey = "providers/google.png",
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Provider
            {
                Slug = "meta", Name = "Meta AI", Website = "https://meta.ai",
                FreeTierSummary = "Llama models open-weight, free via providers",
                ApiCompatible = false, OpenAiCompatible = false,
                ReliabilityScore = 88, Confidence = ConfidenceLevel.ProviderReported,
                LastVerifiedUtc = DateTime.UtcNow.AddDays(-14),
                LogoStorageKey = "providers/meta.png",
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Provider
            {
                Slug = "mistral", Name = "Mistral AI", Website = "https://mistral.ai",
                ApiBaseUrl = "https://api.mistral.ai/v1",
                FreeTierSummary = "Mistral Small free tier available",
                ApiCompatible = true, OpenAiCompatible = false,
                ReliabilityScore = 90, Confidence = ConfidenceLevel.CommunityReported,
                LastVerifiedUtc = DateTime.UtcNow.AddDays(-7),
                LogoStorageKey = "providers/mistral.png",
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            }
        };

        _db.Providers.AddRange(providers);
    }

    private async Task SeedModelsAsync()
    {
        if (await _db.Models.AnyAsync()) return;

        var openai = await _db.Providers.FirstAsync(p => p.Slug == "openai");
        var anthropic = await _db.Providers.FirstAsync(p => p.Slug == "anthropic");
        var google = await _db.Providers.FirstAsync(p => p.Slug == "google");
        var meta = await _db.Providers.FirstAsync(p => p.Slug == "meta");
        var mistral = await _db.Providers.FirstAsync(p => p.Slug == "mistral");

        var models = new[]
        {
            new Model
            {
                Slug = "gpt-4o-mini", Name = "GPT-4o mini", Developer = "OpenAI", Family = "GPT-4",
                ParameterCountB = null, Architecture = ArchitectureKind.Dense,
                ContextWindow = 128_000, Modalities = Modality.Text | Modality.Code,
                License = "Proprietary", Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-2),
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Model
            {
                Slug = "claude-3-haiku", Name = "Claude 3 Haiku", Developer = "Anthropic", Family = "Claude 3",
                ParameterCountB = null, Architecture = ArchitectureKind.Dense,
                ContextWindow = 200_000, Modalities = Modality.Text | Modality.Code,
                License = "Proprietary", Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-3),
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Model
            {
                Slug = "gemini-flash", Name = "Gemini 1.5 Flash", Developer = "Google", Family = "Gemini",
                ParameterCountB = null, Architecture = ArchitectureKind.Dense,
                ContextWindow = 1_000_000, Modalities = Modality.Text | Modality.Image,
                License = "Proprietary", Confidence = ConfidenceLevel.Verified,
                LastVerifiedUtc = DateTime.UtcNow.AddHours(-4),
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Model
            {
                Slug = "llama-3-8b", Name = "Llama 3 8B", Developer = "Meta", Family = "Llama 3",
                ParameterCountB = 8, Architecture = ArchitectureKind.Dense,
                ContextWindow = 128_000, Modalities = Modality.Text | Modality.Code,
                License = "LLM Research License", Confidence = ConfidenceLevel.CommunityReported,
                LastVerifiedUtc = DateTime.UtcNow.AddDays(-14),
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            },
            new Model
            {
                Slug = "mistral-small", Name = "Mistral Small", Developer = "Mistral AI", Family = "Mistral",
                ParameterCountB = null, Architecture = ArchitectureKind.MoE,
                ContextWindow = 128_000, Modalities = Modality.Text | Modality.Code,
                License = "Apache 2.0", Confidence = ConfidenceLevel.ProviderReported,
                LastVerifiedUtc = DateTime.UtcNow.AddDays(-7),
                CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
            }
        };

        _db.Models.AddRange(models);
        await _db.SaveChangesAsync();

        // ProviderModel links
        var gpt4o = await _db.Models.FirstAsync(m => m.Slug == "gpt-4o-mini");
        var claude = await _db.Models.FirstAsync(m => m.Slug == "claude-3-haiku");
        var gemini = await _db.Models.FirstAsync(m => m.Slug == "gemini-flash");
        var llama = await _db.Models.FirstAsync(m => m.Slug == "llama-3-8b");
        var mistralM = await _db.Models.FirstAsync(m => m.Slug == "mistral-small");

        _db.ProviderModels.AddRange(
            new ProviderModel { ProviderId = openai.Id, ModelId = gpt4o.Id, IsAvailable = true },
            new ProviderModel { ProviderId = anthropic.Id, ModelId = claude.Id, IsAvailable = true },
            new ProviderModel { ProviderId = google.Id, ModelId = gemini.Id, IsAvailable = true },
            new ProviderModel { ProviderId = meta.Id, ModelId = llama.Id, IsAvailable = true },
            new ProviderModel { ProviderId = mistral.Id, ModelId = mistralM.Id, IsAvailable = true }
        );
    }

    private async Task SeedFreeOffersAsync()
    {
        if (await _db.FreeOffers.AnyAsync()) return;

        var openai = await _db.Providers.FirstAsync(p => p.Slug == "openai");
        var anthropic = await _db.Providers.FirstAsync(p => p.Slug == "anthropic");
        var google = await _db.Providers.FirstAsync(p => p.Slug == "google");

        var pmOpenai = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "openai");
        var pmAnthropic = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "anthropic");
        var pmGoogle = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "google");

        var offers = new[]
        {
            new FreeOffer
            {
                ProviderModelId = pmOpenai.Id,
                AccessType = AccessType.CompletelyFree,
                RequestsPerDay = 15, RequestsPerMinute = 60,
                InputTokensPerMonth = 1_000_000, OutputTokensPerMonth = 500_000,
                ContextWindow = 128_000,
                Capabilities = CapabilityFlags.Reasoning | CapabilityFlags.ToolCalling | CapabilityFlags.StructuredOutput,
                Channels = AccessChannel.Api | AccessChannel.OpenAiCompatibleApi,
                SignupRequirement = SignupRequirement.AccountRequired,
                Confidence = ConfidenceLevel.Verified, LastVerifiedUtc = DateTime.UtcNow.AddHours(-2)
            },
            new FreeOffer
            {
                ProviderModelId = pmAnthropic.Id,
                AccessType = AccessType.FreeTier,
                RequestsPerDay = 50, RequestsPerMinute = 400,
                InputTokensPerMonth = 5_000_000, OutputTokensPerMonth = 2_000_000,
                ContextWindow = 200_000,
                Capabilities = CapabilityFlags.Reasoning | CapabilityFlags.ToolCalling | CapabilityFlags.StructuredOutput | CapabilityFlags.Streaming,
                Channels = AccessChannel.Api | AccessChannel.OpenAiCompatibleApi,
                SignupRequirement = SignupRequirement.AccountRequired,
                Confidence = ConfidenceLevel.Verified, LastVerifiedUtc = DateTime.UtcNow.AddHours(-3)
            },
            new FreeOffer
            {
                ProviderModelId = pmGoogle.Id,
                AccessType = AccessType.CompletelyFree,
                RequestsPerDay = 15, RequestsPerMinute = 60,
                InputTokensPerMonth = 1_000_000, OutputTokensPerMonth = 500_000,
                ContextWindow = 1_000_000,
                Capabilities = CapabilityFlags.Reasoning | CapabilityFlags.ToolCalling | CapabilityFlags.Vision,
                Channels = AccessChannel.Api,
                SignupRequirement = SignupRequirement.AccountRequired,
                Confidence = ConfidenceLevel.Verified, LastVerifiedUtc = DateTime.UtcNow.AddHours(-4)
            }
        };

        _db.FreeOffers.AddRange(offers);
    }

    private async Task SeedPricingAsync()
    {
        if (await _db.PricingPlans.AnyAsync()) return;

        var pmOpenai = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "openai");
        var pmAnthropic = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "anthropic");
        var pmGoogle = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "google");

        var plans = new[]
        {
            new PricingPlan { ProviderModelId = pmOpenai.Id, Name = "GPT-4o mini pay", InputCostPerM = 0.15m, OutputCostPerM = 0.60m, CachedInputCostPerM = 0.045m, HasFreeTier = true, Confidence = ConfidenceLevel.Verified },
            new PricingPlan { ProviderModelId = pmAnthropic.Id, Name = "Claude 3 Haiku pay", InputCostPerM = 0.25m, OutputCostPerM = 1.25m, CachedInputCostPerM = 0.075m, HasFreeTier = true, Confidence = ConfidenceLevel.Verified },
            new PricingPlan { ProviderModelId = pmGoogle.Id, Name = "Gemini 1.5 Flash pay", InputCostPerM = 0.075m, OutputCostPerM = 0.30m, CachedInputCostPerM = 0.0225m, HasFreeTier = true, Confidence = ConfidenceLevel.Verified }
        };

        _db.PricingPlans.AddRange(plans);
    }

    private async Task SeedChangeEventsAsync()
    {
        if (await _db.ChangeEvents.AnyAsync()) return;

        var pmOpenai = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "openai");
        var pmAnthropic = await _db.ProviderModels.FirstAsync(pm => pm.Provider.Slug == "anthropic");

        var events = new[]
        {
            new ChangeEvent
            {
                ChangeType = ChangeType.FreeTierIncreased, ModelId = pmOpenai.ModelId, ProviderId = pmOpenai.ProviderId,
                OldValue = "10/day", NewValue = "15/day", OccurredAtUtc = DateTime.UtcNow.AddHours(-6),
                Confidence = ConfidenceLevel.Verified, ManuallyVerified = true, SourceId = null
            },
            new ChangeEvent
            {
                ChangeType = ChangeType.ContextChanged, ModelId = pmAnthropic.ModelId, ProviderId = pmAnthropic.ProviderId,
                OldValue = "100k", NewValue = "200k", OccurredAtUtc = DateTime.UtcNow.AddHours(-18),
                Confidence = ConfidenceLevel.Verified, ManuallyVerified = true, SourceId = null
            },
            new ChangeEvent
            {
                ChangeType = ChangeType.PriceDecreased, ModelId = pmOpenai.ModelId, ProviderId = pmOpenai.ProviderId,
                OldValue = "0.30/m input", NewValue = "0.15/m input", OccurredAtUtc = DateTime.UtcNow.AddHours(-48),
                Confidence = ConfidenceLevel.CommunityReported, ManuallyVerified = true, SourceId = null
            }
        };

        _db.ChangeEvents.AddRange(events);
    }
}
