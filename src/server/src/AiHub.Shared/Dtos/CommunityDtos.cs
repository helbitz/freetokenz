namespace AiHub.Shared.Dtos;

// ---- User account DTOs (IDEA §31) ----
public class UserDto
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public string? ReputationLevel { get; set; }
    public int ReputationScore { get; set; }
    public bool IsAdmin { get; set; }
}

public class UserProfileDto : UserDto
{
    public List<UserHardwareProfileDto> HardwareProfiles { get; set; } = new();
    public List<WatchlistDto> Watchlists { get; set; } = new();
    public List<AlertDto> Alerts { get; set; } = new();
    public List<ReviewDto> Reviews { get; set; } = new();
    public List<CommunityBenchmarkDto> Benchmarks { get; set; } = new();
}

// ---- Hardware Profile DTOs (IDEA §32) ----
public class UserHardwareProfileDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public Guid? PrimaryGpuHardwareId { get; set; }
    public string? GpuText { get; set; }
    public double? VramGb { get; set; }
    public double? RamGb { get; set; }
    public string? CpuText { get; set; }
    public string? OperatingSystem { get; set; }
}

// ---- Watchlist DTOs (IDEA §14, §31) ----
public class WatchlistDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
    public Guid? FreeOfferId { get; set; }
    public Guid? PricingPlanId { get; set; }
    public string? WatchKind { get; set; }
}

// ---- Alert DTOs (IDEA §14) ----
public class AlertDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public required string Condition { get; set; }
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
    public bool EmailEnabled { get; set; }
    public bool BrowserEnabled { get; set; }
    public bool IsActive { get; set; }
    public DateTime? LastTriggeredUtc { get; set; }
}

// ---- Review DTOs (IDEA §30) ----
public class ReviewDto
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public Guid? ModelId { get; set; }
    public Guid? ProviderId { get; set; }
    public Guid? ToolId { get; set; }
    public Guid? AgentId { get; set; }
    public Guid? RuntimeId { get; set; }
    public double? ModelQuality { get; set; }
    public double? Coding { get; set; }
    public double? Reasoning { get; set; }
    public double? Speed { get; set; }
    public double? Reliability { get; set; }
    public bool WouldRecommend { get; set; }
    public string? HardwareText { get; set; }
    public string? ProviderText { get; set; }
    public string? RuntimeText { get; set; }
    public string? Body { get; set; }
    public DateOnly? DateTested { get; set; }
    public string? AuthorDisplayName { get; set; }
}

// ---- Community Benchmark DTOs (IDEA §22) ----
public class CommunityBenchmarkDto
{
    public Guid Id { get; set; }
    public Guid ModelId { get; set; }
    public Guid? HardwareId { get; set; }
    public Guid? QuantizationId { get; set; }
    public Guid? RuntimeId { get; set; }
    public string? HardwareText { get; set; }
    public string? QuantizationText { get; set; }
    public string? RuntimeText { get; set; }
    public string? ModelVersionText { get; set; }
    public long? ContextLength { get; set; }
    public int? BatchSize { get; set; }
    public string? PromptEvaluation { get; set; }
    public double? TokensPerSecond { get; set; }
    public double? PromptProcessingSpeed { get; set; }
    public double? TimeToFirstTokenMs { get; set; }
    public int? TrustScore { get; set; }
    public bool IsApproved { get; set; }
    public DateTime SubmittedAtUtc { get; set; }
    public string? AuthorDisplayName { get; set; }
}

// ---- Forum DTOs (IDEA §29) ----
public class ForumCategoryDto
{
    public Guid Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<ForumThreadDto> Threads { get; set; } = new();
}

public class ForumThreadDto
{
    public Guid Id { get; set; }
    public Guid ForumCategoryId { get; set; }
    public Guid? AuthorUserId { get; set; }
    public required string Title { get; set; }
    public string? Body { get; set; }
    public int Upvotes { get; set; }
    public bool IsResolved { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public string? AuthorDisplayName { get; set; }
    public List<ForumPostDto> Posts { get; set; } = new();
}

public class ForumPostDto
{
    public Guid Id { get; set; }
    public Guid ForumThreadId { get; set; }
    public Guid? AuthorUserId { get; set; }
    public string? Body { get; set; }
    public int Upvotes { get; set; }
    public bool IsAcceptedAnswer { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public string? AuthorDisplayName { get; set; }
}