namespace AiHub.Domain.Common;

/// <summary>Confidence/provenance status for any data point (IDEA §4.2, §40).</summary>
public enum ConfidenceLevel
{
    Verified,
    ProviderReported,
    CommunityReported,
    Estimated,
    Outdated,
    Unknown
}

/// <summary>Data freshness category derived from LastVerifiedUtc (IDEA §40).</summary>
public enum FreshnessCategory
{
    VerifiedLessThan24h,
    Verified1To7Days,
    Verified7To30Days,
    OlderThan30Days,
    Unknown
}

/// <summary>Source type for provenance tracking (IDEA §38).</summary>
public enum SourceType
{
    OfficialProvider,
    OfficialModelCard,
    GitHub,
    Documentation,
    CommunitySubmission,
    IndependentBenchmark,
    AutomatedDiscovery
}

/// <summary>Model access modality (IDEA §7.1).</summary>
public enum AccessType
{
    CompletelyFree,
    FreeTier,
    FreeWithDailyQuota,
    FreeWithMonthlyQuota,
    PromotionalFreeAccess,
    FreeForDevelopmentTesting,
    FreeThroughThirdParty,
    FreeButRequiresPaymentMethod,
    FreeButRateLimited
}

/// <summary>Signup requirement for a free offer (IDEA §7.2).</summary>
public enum SignupRequirement
{
    NoAccount,
    AccountRequired,
    PhoneVerification,
    PaymentMethodRequired
}

/// <summary>Type of change tracked in ChangeEvent (IDEA §13).</summary>
public enum ChangeType
{
    FreeTierAdded,
    FreeTierIncreased,
    FreeTierDecreased,
    ModelAdded,
    ModelRemoved,
    PriceIncreased,
    PriceDecreased,
    ContextChanged,
    ApiCapabilityAdded,
    ApiCapabilityRemoved
}

/// <summary>Model type taxonomy (IDEA §7.2).</summary>
public enum ModelType
{
    Text,
    Reasoning,
    Coding,
    Vision,
    Audio,
    Image,
    Embedding,
    Multimodal
}

/// <summary>Architecture family flag (IDEA §9).</summary>
public enum ArchitectureKind
{
    Dense,
    MoE
}

/// <summary>Modality flags stored as a bitmask on Model.</summary>
[Flags]
public enum Modality
{
    None = 0,
    Text = 1,
    Image = 2,
    Audio = 4,
    Video = 8,
    Code = 16
}

/// <summary>Capability flags (IDEA §9).</summary>
[Flags]
public enum CapabilityFlags
{
    None = 0,
    Reasoning = 1,
    Coding = 2,
    Vision = 4,
    Audio = 8,
    ToolCalling = 16,
    StructuredOutput = 32,
    FunctionCalling = 64,
    Streaming = 128,
    JsonMode = 256,
    SystemPrompts = 512
}

/// <summary>Access channel for an offer (IDEA §7.2).</summary>
[Flags]
public enum AccessChannel
{
    None = 0,
    Api = 1,
    WebInterface = 2,
    OpenAiCompatibleApi = 4,
    Sdk = 8,
    Cli = 16
}
