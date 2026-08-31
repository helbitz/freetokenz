namespace AiHub.Shared.Dtos;

/// <summary>Provenance info attached to any data point (IDEA §38, §40).</summary>
public class ProvenanceDto
{
    public string? SourceUrl { get; set; }
    public string? SourceType { get; set; }
    public DateTime? DiscoveredAtUtc { get; set; }
    public DateTime? VerifiedAtUtc { get; set; }
    public string? VerificationMethod { get; set; }
    public string? Confidence { get; set; }
    public DateTime? LastVerifiedUtc { get; set; }
    public string? FreshnessCategory { get; set; }
}

/// <summary>Compact provider summary DTO.</summary>
public class ProviderSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? LogoStorageKey { get; set; }
    public bool ApiCompatible { get; set; }
    public bool OpenAiCompatible { get; set; }
    public int? ReliabilityScore { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

/// <summary>Compact model summary DTO.</summary>
public class ModelSummaryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Developer { get; set; }
    public double? ParameterCountB { get; set; }
    public long? ContextWindow { get; set; }
    public string? Modalities { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

/// <summary>Free offer summary DTO (IDEA §7.3 card).</summary>
public class FreeOfferSummaryDto
{
    public Guid Id { get; set; }
    public string ProviderName { get; set; } = string.Empty;
    public string ModelName { get; set; } = string.Empty;
    public string AccessType { get; set; } = string.Empty;
    public int? RequestsPerDay { get; set; }
    public int? RequestsPerMinute { get; set; }
    public long? InputTokensPerMonth { get; set; }
    public long? OutputTokensPerMonth { get; set; }
    public long? ContextWindow { get; set; }
    public bool ToolCalling { get; set; }
    public bool Vision { get; set; }
    public bool Api { get; set; }
    public ProvenanceDto? Provenance { get; set; }
}

/// <summary>Pricing comparison row DTO (IDEA §12).</summary>
public class PricingComparisonDto
{
    public Guid Id { get; set; }
    public string ModelName { get; set; } = string.Empty;
    public string ProviderName { get; set; } = string.Empty;
    public decimal? InputCostPerM { get; set; }
    public decimal? OutputCostPerM { get; set; }
    public decimal? CachedInputCostPerM { get; set; }
    public decimal? BatchCostPerM { get; set; }
    public bool HasFreeTier { get; set; }
    public long? ContextWindow { get; set; }
}

/// <summary>Change event DTO (IDEA §13, §62).</summary>
public class ChangeEventDto
{
    public Guid Id { get; set; }
    public string ChangeType { get; set; } = string.Empty;
    public string? ModelName { get; set; }
    public string? ProviderName { get; set; }
    public DateTime OccurredAtUtc { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public string? Confidence { get; set; }
    public bool ManuallyVerified { get; set; }
    public string? SourceUrl { get; set; }
}
