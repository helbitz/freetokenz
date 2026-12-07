namespace AiHub.Shared.Dtos;

using System.Text.Json.Serialization;

/// <summary>Compact public model summary for /api/public/models.</summary>
public class PublicModelDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Developer { get; set; }
    public long? ContextWindow { get; set; }
    public string? Modalities { get; set; }
}

/// <summary>Compact public provider summary for /api/public/providers.</summary>
public class PublicProviderDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool ApiCompatible { get; set; }
    public bool OpenAiCompatible { get; set; }
    public int? ReliabilityScore { get; set; }
}

/// <summary>Compact public free-offer summary for /api/public/free-offers.</summary>
public class PublicFreeOfferDto
{
    public Guid Id { get; set; }
    public string ProviderName { get; set; } = string.Empty;
    public string ModelName { get; set; } = string.Empty;
    public string AccessType { get; set; } = string.Empty;
    public int? RequestsPerDay { get; set; }
    public long? ContextWindow { get; set; }
    public bool Api { get; set; }
}

/// <summary>Compact public pricing row for /api/public/pricing.</summary>
public class PublicPricingDto
{
    public Guid Id { get; set; }
    public string ModelName { get; set; } = string.Empty;
    public string ProviderName { get; set; } = string.Empty;
    public decimal? InputCostPerM { get; set; }
    public decimal? OutputCostPerM { get; set; }
    public decimal? CachedInputCostPerM { get; set; }
    public bool HasFreeTier { get; set; }
    public long? ContextWindow { get; set; }
}

/// <summary>Compact public benchmark placeholder for /api/public/benchmarks.</summary>
public class PublicBenchmarkDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

/// <summary>Compact public change event for /api/public/changes.</summary>
public class PublicChangeEventDto
{
    public Guid Id { get; set; }
    public string ChangeType { get; set; } = string.Empty;
    public string? ModelName { get; set; }
    public string? ProviderName { get; set; }
    public DateTime OccurredAtUtc { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public string? Confidence { get; set; }
    public string? SourceUrl { get; set; }
}

/// <summary>API key record returned without the secret hash.</summary>
public class ApiKeyRecord
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Prefix { get; set; } = string.Empty;
    public string? OwnerEmail { get; set; }

    /// <summary>Owning account id (set from the session at creation) — owner/admin access control.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public Guid? OwnerUserId { get; set; }

    public bool Revoked { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string StoredHash { get; set; } = string.Empty;

    /// <summary>
    /// Raw key secret — populated ONLY in the POST /api/keys create response,
    /// exactly once at creation time. Never persisted, never returned again.
    /// </summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Secret { get; set; }
}

/// <summary>Create API key request body.</summary>
public class CreateApiKeyRequest
{
    public required string Name { get; set; }
    public required string Email { get; set; }
    public DateTimeOffset? ExpiresAt { get; set; }
}
