namespace AiHub.Shared.Dtos;

/// <summary>Extended provider detail (IDEA §11).</summary>
public class ProviderDetailDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Website { get; set; }
    public string? ApiBaseUrl { get; set; }
    public string? LogoStorageKey { get; set; }
    public string? FreeTierSummary { get; set; }
    public bool ApiCompatible { get; set; }
    public bool OpenAiCompatible { get; set; }
    public int? ReliabilityScore { get; set; }
    public DateTime? LastVerifiedUtc { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }
    public List<ModelSummaryDto> Models { get; set; } = new();
    public List<FreeOfferSummaryDto> FreeOffers { get; set; } = new();
    public List<PricingComparisonDto> PricingPlans { get; set; } = new();
    public List<ChangeEventDto> RecentChanges { get; set; } = new();
}

/// <summary>Extended model detail (IDEA §10).</summary>
public class ModelDetailDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Developer { get; set; }
    public string? Family { get; set; }
    public DateOnly? ReleaseDate { get; set; }
    public string Architecture { get; set; } = string.Empty;
    public double? ParameterCountB { get; set; }
    public double? ActiveParametersB { get; set; }
    public long? ContextWindow { get; set; }
    public string? Modalities { get; set; }
    public string? License { get; set; }
    public DateTime? LastVerifiedUtc { get; set; }
    public string? Confidence { get; set; }
    public ProvenanceDto? Provenance { get; set; }

    public List<string> Capabilities { get; set; } = new();
    public List<ProviderOffersDto> ProviderOffers { get; set; } = new();
    public List<QuantizationInfoDto> Quantizations { get; set; } = new();
    public List<BenchmarkScoreDto> Benchmarks { get; set; } = new();
}

/// <summary>A model offered by a provider, with its free/pricing offers (IDEA §9, §10).</summary>
public class ProviderOffersDto
{
    public Guid ProviderModelId { get; set; }
    public string ProviderName { get; set; } = string.Empty;
    public string ProviderSlug { get; set; } = string.Empty;
    public bool ApiCompatible { get; set; }
    public bool OpenAiCompatible { get; set; }
    public List<FreeOfferSummaryDto> FreeOffers { get; set; } = new();
    public List<PricingComparisonDto> PricingPlans { get; set; } = new();
}

/// <summary>Quantization availability summary for a model (IDEA §16, §17).</summary>
public class QuantizationInfoDto
{
    public string Name { get; set; } = string.Empty;
    public string? Format { get; set; }
    public int? BitsPerWeight { get; set; }
    public double? EstimatedVramGb { get; set; }
    public double? EstimatedRamGb { get; set; }
    public string? Confidence { get; set; }
}

/// <summary>Benchmark score for a model (IDEA §22).</summary>
public class BenchmarkScoreDto
{
    public string BenchmarkName { get; set; } = string.Empty;
    public double? Score { get; set; }
    public string? Unit { get; set; }
    public string? Confidence { get; set; }
}

/// <summary>Change event detail with links (IDEA §13).</summary>
public class ChangeEventDetailDto : ChangeEventDto
{
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
    public Guid? FreeOfferId { get; set; }
    public Guid? PricingPlanId { get; set; }
    public string? SourceUrl { get; set; }
}

/// <summary>Workload cost calculator input (IDEA §12).</summary>
public class WorkloadEstimateRequest
{
    public long MonthlyInputTokens { get; set; }
    public long MonthlyOutputTokens { get; set; }
    public int RequestsPerDay { get; set; }
    public long AverageContext { get; set; }
}

/// <summary>Workload cost estimate row (IDEA §12).</summary>
public class WorkloadEstimateDto
{
    public Guid ProviderModelId { get; set; }
    public string ModelName { get; set; } = string.Empty;
    public string ProviderName { get; set; } = string.Empty;
    public decimal EstimatedMonthlyCost { get; set; }
    public decimal? InputCostPerM { get; set; }
    public decimal? OutputCostPerM { get; set; }
    public bool HasFreeTier { get; set; }
}
