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
        await SeedHardwareAndRuntimesAsync();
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

    private async Task SeedHardwareAndRuntimesAsync()
    {
        // Seed hardware (IDEA §23) — only if none exist yet
        if (!await _db.Hardware.AnyAsync())
        {
            var hw = new[]
            {
                new Hardware
                {
                    Slug = "rtx-4090", Name = "NVIDIA RTX 4090", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 24, MemoryBandwidthGbps = 1008, Architecture = "Ada Lovelace",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 450, ApproxPriceUsd = 1599, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "rtx-4070-ti", Name = "NVIDIA RTX 4070 Ti", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 16, MemoryBandwidthGbps = 504, Architecture = "Ada Lovelace",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 285, ApproxPriceUsd = 799, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "rtx-4070-super", Name = "NVIDIA RTX 4070 Super", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 16, MemoryBandwidthGbps = 504, Architecture = "Ada Lovelace",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 220, ApproxPriceUsd = 599, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "rtx-3060-12gb", Name = "NVIDIA RTX 3060 12GB", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 12, MemoryBandwidthGbps = 360, Architecture = "Ampere",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 170, ApproxPriceUsd = 299, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "rtx-4060-ti", Name = "NVIDIA RTX 4060 Ti 16GB", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 16, MemoryBandwidthGbps = 288, Architecture = "Ada Lovelace",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 165, ApproxPriceUsd = 499, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "apple-m4-max", Name = "Apple M4 Max", Manufacturer = "Apple", Kind = "AppleSilicon",
                    VramGb = 128, MemoryBandwidthGbps = 546, Architecture = "M4 Max",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = null, ApproxPriceUsd = 1399, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "amd-rx-7900-xt", Name = "AMD Radeon RX 7900 XT", Manufacturer = "AMD", Kind = "GPU",
                    VramGb = 20, MemoryBandwidthGbps = 960, Architecture = "RDNA 3",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 315, ApproxPriceUsd = 899, Confidence = ConfidenceLevel.CommunityReported,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-7), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "intel-arc-a770", Name = "Intel Arc A770 16GB", Manufacturer = "Intel", Kind = "GPU",
                    VramGb = 16, MemoryBandwidthGbps = 512, Architecture = "Xe2",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 225, ApproxPriceUsd = 329, Confidence = ConfidenceLevel.CommunityReported,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-7), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "amd-rx-7600-xt", Name = "AMD Radeon RX 7600 XT", Manufacturer = "AMD", Kind = "GPU",
                    VramGb = 16, MemoryBandwidthGbps = 288, Architecture = "RDNA 3",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 165, ApproxPriceUsd = 279, Confidence = ConfidenceLevel.CommunityReported,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-7), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Hardware
                {
                    Slug = "nvidia-rtx-4060", Name = "NVIDIA RTX 4060 8GB", Manufacturer = "NVIDIA", Kind = "GPU",
                    VramGb = 8, MemoryBandwidthGbps = 192, Architecture = "Ada Lovelace",
                    SupportsFp16 = true, SupportsBf16 = true, SupportsTensor = true,
                    TypicalPowerW = 115, ApproxPriceUsd = 299, Confidence = ConfidenceLevel.Verified,
                    PriceVerifiedUtc = DateTime.UtcNow.AddDays(-1), CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                }
            };
            _db.Hardware.AddRange(hw);
            await _db.SaveChangesAsync();
        }

        // Seed runtimes (IDEA §19) — only if none exist yet
        if (!await _db.Runtimes.AnyAsync())
        {
            var runtimes = new[]
            {
                new Runtime
                {
                    Slug = "llama-cpp", Name = "llama.cpp",
                    Description = "The most popular GGML/GGUF inference engine. Lightweight, cross-platform, excellent quantization support.",
                    SupportsWindows = true, SupportsLinux = true, SupportsMacos = true,
                    SupportsNvidia = true, SupportsAmd = true, SupportsIntel = true, SupportsAppleSilicon = true,
                    MultiGpu = true, ToolCalling = true, InstallationDifficulty = 3,
                    GitHubUrl = "https://github.com/ggerganov/llama.cpp", DocsUrl = "https://github.com/ggerganov/llama.cpp/blob/master/README.md",
                    Confidence = ConfidenceLevel.Verified, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "ollama", Name = "Ollama",
                    Description = "Simple, fast, cross-platform AI runtime. Manage models with a single command. Great for beginners.",
                    SupportsWindows = true, SupportsLinux = true, SupportsMacos = true,
                    SupportsNvidia = true, SupportsAmd = false, SupportsIntel = false, SupportsAppleSilicon = true,
                    MultiGpu = false, ToolCalling = true, InstallationDifficulty = 1,
                    GitHubUrl = "https://github.com/ollama/ollama", DocsUrl = "https://ollama.com/docs",
                    Confidence = ConfidenceLevel.Verified, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "lm-studio", Name = "LM Studio",
                    Description = "Desktop app for running local LLMs with a beautiful UI. Built-in model discovery and chat interface.",
                    SupportsWindows = true, SupportsLinux = true, SupportsMacos = true,
                    SupportsNvidia = true, SupportsAmd = true, SupportsIntel = true, SupportsAppleSilicon = true,
                    MultiGpu = false, ToolCalling = true, InstallationDifficulty = 1,
                    GitHubUrl = "https://github.com/linera-ai/lm-studio", DocsUrl = "https://lmstudio.ai/docs",
                    Confidence = ConfidenceLevel.Verified, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "vllm", Name = "vLLM",
                    Description = "High-throughput inference server for LLMs. PagedAttention, continuous batching, and multi-GPU support.",
                    SupportsWindows = false, SupportsLinux = true, SupportsMacos = false,
                    SupportsNvidia = true, SupportsAmd = false, SupportsIntel = false, SupportsAppleSilicon = false,
                    MultiGpu = true, ToolCalling = true, InstallationDifficulty = 4,
                    GitHubUrl = "https://github.com/vllm-project/vllm", DocsUrl = "https://docs.vllm.ai",
                    Confidence = ConfidenceLevel.ProviderReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "mlx", Name = "MLX",
                    Description = "Apple's machine learning framework for Apple Silicon. Memory-efficient, easy to use, native M-series support.",
                    SupportsWindows = false, SupportsLinux = false, SupportsMacos = true,
                    SupportsNvidia = false, SupportsAmd = false, SupportsIntel = false, SupportsAppleSilicon = true,
                    MultiGpu = false, ToolCalling = true, InstallationDifficulty = 2,
                    GitHubUrl = "https://github.com/ml-explore/mlx", DocsUrl = "https://ml-explore.github.io/mlx/",
                    Confidence = ConfidenceLevel.ProviderReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "koboldcpp", Name = "KoboldCpp",
                    Description = "User-friendly GGML/GGUF inference with a web UI. Great for storytelling and roleplay. Built on llama.cpp.",
                    SupportsWindows = true, SupportsLinux = true, SupportsMacos = true,
                    SupportsNvidia = true, SupportsAmd = true, SupportsIntel = true, SupportsAppleSilicon = true,
                    MultiGpu = false, ToolCalling = false, InstallationDifficulty = 2,
                    GitHubUrl = "https://github.com/LostRuins/koboldcpp", DocsUrl = "https://koboldcpp.ai",
                    Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "text-generation-webui", Name = "text-generation-webui (Oobabooga)",
                    Description = "Popular web UI for running LLMs locally. Supports many models and extensions. Extensive customization.",
                    SupportsWindows = true, SupportsLinux = true, SupportsMacos = true,
                    SupportsNvidia = true, SupportsAmd = true, SupportsIntel = true, SupportsAppleSilicon = false,
                    MultiGpu = true, ToolCalling = true, InstallationDifficulty = 3,
                    GitHubUrl = "https://github.com/oobabooga/text-generation-webui", DocsUrl = "https://github.com/oobabooga/text-generation-webui/wiki",
                    Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                },
                new Runtime
                {
                    Slug = "exllamav2", Name = "ExLlamaV2",
                    Description = "Fast inference engine optimized for NVIDIA GPUs. Excellent for FP16 and quantized models.",
                    SupportsWindows = true, SupportsLinux = false, SupportsMacos = false,
                    SupportsNvidia = true, SupportsAmd = false, SupportsIntel = false, SupportsAppleSilicon = false,
                    MultiGpu = true, ToolCalling = false, InstallationDifficulty = 3,
                    GitHubUrl = "https://github.com/tie-tyrant/exlalamav2", DocsUrl = "https://github.com/tie-tyrant/exlalamav2/wiki",
                    Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-30)
                }
            };
            _db.Runtimes.AddRange(runtimes);
            await _db.SaveChangesAsync();
        }

        await SeedNewsAsync();
        await SeedTutorialsAsync();
        await SeedWikiEntriesAsync();
    }

    private async Task SeedNewsAsync()
    {
        if (await _db.NewsArticles.AnyAsync()) return;

        var news = new[]
        {
            new NewsArticle
            {
                Slug = "llama-4-launch", Title = "Meta launches Llama 4 with native multimodal reasoning",
                Summary = "Meta released Llama 4, its first natively multimodal model family, with significantly improved reasoning and tool-use capabilities.",
                ContentMarkdown = "Meta announced Llama 4, marking a shift to natively multimodal architectures. The model family supports image and text inputs with improved reasoning.",
                Category = "ModelReleases", WhyUsersCare = "New open-weight models expand free options across the ecosystem.",
                WhoIsAffected = "All developers and researchers using open-weight LLMs.", TechnicalDetails = "Multimodal transformer, multiple sizes.",
                PublishedDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1)), Confidence = ConfidenceLevel.CommunityReported,
                CreatedAtUtc = DateTime.UtcNow
            },
            new NewsArticle
            {
                Slug = "grok-3-free-tier", Title = "xAI expands Grok-3 access with new free tier",
                Summary = "xAI introduced a free tier for Grok-3, making the latest model available without subscription.",
                ContentMarkdown = "xAI launched a free tier for Grok-3, allowing users to access the latest model without a paid subscription. Rate-limited but generous.",
                Category = "ProviderChanges", WhyUsersCare = "More free access to frontier models reduces cost for developers.",
                WhoIsAffected = "Users previously limited to paid Grok access.", TechnicalDetails = "Rate-limited free endpoint.",
                PublishedDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-3)), Confidence = ConfidenceLevel.CommunityReported,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-3)
            },
            new NewsArticle
            {
                Slug = "llama-cpp-0-3", Title = "llama.cpp 0.3 brings vLLM-compatible server mode",
                Summary = "The popular local inference engine added a vLLM-compatible server mode for easier integration.",
                ContentMarkdown = "llama.cpp 0.3 introduces a vLLM-compatible server mode, allowing local runs to plug into existing vLLM tooling and APIs.",
                Category = "LocalAi", WhyUsersCare = "Better compatibility means more tools work with local inference.",
                WhoIsAffected = "Anyone running local LLMs with llama.cpp.", TechnicalDetails = "vLLM-compatible server, new quantization options.",
                PublishedDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-7)), Confidence = ConfidenceLevel.CommunityReported,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-7)
            },
            new NewsArticle
            {
                Slug = "apple-intelligence-api", Title = "Apple opens on-device AI APIs to third-party developers",
                Summary = "Apple announced new frameworks enabling third-party apps to use on-device Apple Intelligence models.",
                ContentMarkdown = "Apple opened on-device AI APIs, allowing third-party developers to leverage Apple Intelligence models directly in their applications.",
                Category = "Tools", WhyUsersCare = "On-device AI becomes accessible to more apps without cloud costs.",
                WhoIsAffected = "iOS/macOS developers targeting Apple Silicon devices.", TechnicalDetails = "New Foundation Models framework.",
                PublishedDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-14)), Confidence = ConfidenceLevel.CommunityReported,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-14)
            },
            new NewsArticle
            {
                Slug = "mistral-small-4", Title = "Mistral AI releases Mistral Small 4 — efficient multilingual model",
                Summary = "Mistral released Mistral Small 4, a compact multilingual model optimized for low-latency, high-throughput deployments.",
                ContentMarkdown = "Mistral Small 4 targets efficient multilingual inference with low latency, making it suitable for edge and API deployments.",
                Category = "ModelReleases", WhyUsersCare = "Smaller efficient models reduce hosting costs for developers.",
                WhoIsAffected = "Developers needing multilingual, low-latency inference.", TechnicalDetails = "Multilingual, efficient architecture.",
                PublishedDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-5)), Confidence = ConfidenceLevel.CommunityReported,
                CreatedAtUtc = DateTime.UtcNow.AddDays(-5)
            }
        };

        _db.NewsArticles.AddRange(news);
        await _db.SaveChangesAsync();
    }

    private async Task SeedTutorialsAsync()
    {
        if (await _db.Tutorials.AnyAsync()) return;

        var tutorials = new[]
        {
            new Tutorial
            {
                Slug = "getting-started-llama-cpp", Title = "Getting started with llama.cpp",
                Summary = "Complete guide to running LLMs locally with llama.cpp — from installation to first inference.",
                ContentMarkdown = "This tutorial covers installing llama.cpp, downloading models, and running inference on your own hardware.",
                Difficulty = "Beginner", EstimatedTime = "30 min", RequiredHardware = "GPU with 8GB+ VRAM recommended",
                OperatingSystem = "Windows, Linux, macOS", SoftwareVersions = "llama.cpp v0.3", ModelsTested = "Llama 3, Mistral",
                LastTested = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-3)),
                Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-3)
            },
            new Tutorial
            {
                Slug = "ollama-quickstart", Title = "Ollama quickstart — run any model in minutes",
                Summary = "Set up Ollama locally and start chatting with open-weight models in under five minutes.",
                ContentMarkdown = "This quickstart walks you through installing Ollama, pulling models, and using the CLI and API.",
                Difficulty = "Beginner", EstimatedTime = "15 min", RequiredHardware = "8GB RAM minimum",
                OperatingSystem = "Windows, Linux, macOS", SoftwareVersions = "Ollama 0.5", ModelsTested = "Llama 3, Phi-4",
                LastTested = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-5)),
                Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-5)
            },
            new Tutorial
            {
                Slug = "quantization-explained", Title = "Quantization explained — GGUF, AWQ, GPTQ",
                Summary = "Understanding quantization formats, tradeoffs, and how to choose the right one for your hardware.",
                ContentMarkdown = "This guide explains GGUF, AWQ, and GPTQ quantization formats, their tradeoffs, and how to choose the right format.",
                Difficulty = "Intermediate", EstimatedTime = "45 min", RequiredHardware = "Varies by format",
                OperatingSystem = "All", SoftwareVersions = "llama.cpp, transformers", ModelsTested = "All major open models",
                LastTested = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-10)),
                Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-10)
            },
            new Tutorial
            {
                Slug = "vllm-deployment", Title = "Deploying vLLM for high-throughput serving",
                Summary = "Production deployment guide for vLLM with continuous batching and tensor parallelism.",
                ContentMarkdown = "This guide covers deploying vLLM in production with continuous batching, tensor parallelism, and GPU optimization.",
                Difficulty = "Advanced", EstimatedTime = "60 min", RequiredHardware = "Multi-GPU (A100/H100 recommended)",
                OperatingSystem = "Linux", SoftwareVersions = "vLLM 0.6", ModelsTested = "Llama 3, Mixtral",
                LastTested = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-14)),
                Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-14)
            },
            new Tutorial
            {
                Slug = "mlx-setup-mac", Title = "MLX setup — Apple Silicon optimization",
                Summary = "Get the most out of Apple Silicon with MLX — load, quantize, and run models efficiently.",
                ContentMarkdown = "This tutorial covers MLX setup on Apple Silicon, model loading, quantization, and performance tips.",
                Difficulty = "Intermediate", EstimatedTime = "40 min", RequiredHardware = "Apple Silicon (M1+)",
                OperatingSystem = "macOS", SoftwareVersions = "MLX 0.1", ModelsTested = "Llama 3, Mistral",
                LastTested = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-7)),
                Confidence = ConfidenceLevel.CommunityReported, CreatedAtUtc = DateTime.UtcNow.AddDays(-7)
            }
        };

        _db.Tutorials.AddRange(tutorials);
        await _db.SaveChangesAsync();
    }

    private async Task SeedWikiEntriesAsync()
    {
        if (await _db.WikiEntries.AnyAsync()) return;

        var wiki = new[]
        {
            new WikiEntry
            {
                Slug = "gguf", Term = "What is GGUF?",
                Definition = "GGUF (GPT-Generated Unified Format) is a file format for storing quantized large language models.",
                Category = "Formats", SeeAlso = new List<string> { "quantization", "llama.cpp", "vLLM" }
            },
            new WikiEntry
            {
                Slug = "quantization", Term = "Quantization explained",
                Definition = "Quantization reduces model size and memory usage by representing weights with fewer bits.",
                Category = "Concepts", SeeAlso = new List<string> { "gguf", "awq", "gptq", "vram-calculator" }
            },
            new WikiEntry
            {
                Slug = "kv-cache", Term = "What is KV cache?",
                Definition = "Key-Value (KV) cache stores previously computed attention keys and values to avoid redundant computation during inference.",
                Category = "Algorithms", SeeAlso = new List<string> { "vram-calculator", "flash-attention", "llama.cpp" }
            },
            new WikiEntry
            {
                Slug = "flash-attention", Term = "Flash Attention",
                Definition = "Flash Attention is an optimized attention algorithm that reduces memory complexity from O(n^2) to O(n).",
                Category = "Algorithms", SeeAlso = new List<string> { "kv-cache", "attention", "transformer" }
            },
            new WikiEntry
            {
                Slug = "moe", Term = "Mixture of Experts (MoE)",
                Definition = "MoE is a neural network architecture that routes input to a subset of expert networks.",
                Category = "Concepts", SeeAlso = new List<string> { "transformer", "mixtral", "routing" }
            },
            new WikiEntry
            {
                Slug = "speculative-decoding", Term = "Speculative Decoding",
                Definition = "Speculative decoding accelerates inference by using a small draft model to propose tokens.",
                Category = "Algorithms", SeeAlso = new List<string> { "llama.cpp", "vLLM", "inference" }
            },
            new WikiEntry
            {
                Slug = "tensor-parallelism", Term = "Tensor Parallelism",
                Definition = "Tensor parallelism splits individual weight matrices across multiple GPUs.",
                Category = "Concepts", SeeAlso = new List<string> { "vllm", "gpu", "inference" }
            },
            new WikiEntry
            {
                Slug = "context-length", Term = "Context Length",
                Definition = "Context length is the maximum number of tokens a model can process in a single prompt.",
                Category = "Concepts", SeeAlso = new List<string> { "vram-calculator", "kv-cache", "transformer" }
            },
            new WikiEntry
            {
                Slug = "batch-size", Term = "Batch Size",
                Definition = "Batch size determines how many prompts are processed simultaneously.",
                Category = "Concepts", SeeAlso = new List<string> { "vllm", "throughput", "inference" }
            },
            new WikiEntry
            {
                Slug = "tool-calling", Term = "Tool Calling",
                Definition = "Tool calling enables models to invoke external functions and APIs.",
                Category = "Concepts", SeeAlso = new List<string> { "agents", "function-calling", "rag" }
            },
            new WikiEntry
            {
                Slug = "rag", Term = "RAG (Retrieval-Augmented Generation)",
                Definition = "RAG augments LLM outputs by retrieving relevant documents from an external knowledge base.",
                Category = "Concepts", SeeAlso = new List<string> { "tool-calling", "embedding", "vector-database" }
            },
            new WikiEntry
            {
                Slug = "llama-cpp", Term = "llama.cpp",
                Definition = "llama.cpp is a portable, high-performance inference framework for LLMs.",
                Category = "Tools", SeeAlso = new List<string> { "gguf", "quantization", "vram-calculator", "can-i-run-it" }
            }
        };

        _db.WikiEntries.AddRange(wiki);
        await _db.SaveChangesAsync();
    }
}
