namespace AiHub.Shared.Dtos;

// ---- Recommendation DTOs (IDEA §25) ----
public class RecommendationRequest
{
    public bool FreeOnly { get; set; }
    public bool UseCloud { get; set; }
    public string? Modality { get; set; }
    public double? HardwareThreshold { get; set; }
    public long? ContextWindowMin { get; set; }
    public int PageSize { get; set; } = 10;
}

public class RecommendationDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ModelSlug { get; set; }
    public string? ProviderSlug { get; set; }
    public string? RuntimeSlug { get; set; }
    public string? Quantization { get; set; }
    public string? Reasoning { get; set; }
    public double? Score { get; set; }
    public required string RecommendationType { get; set; }
    public double? ParametersB { get; set; }
    public long? ContextWindow { get; set; }
}