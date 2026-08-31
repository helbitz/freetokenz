namespace AiHub.Shared.Dtos;

/// <summary>Filter parameters for the Free AI directory (IDEA §7.2).</summary>
public class FreeOfferFilter
{
    public string? Query { get; set; }
    public string? Provider { get; set; }
    public string? ModelType { get; set; }
    public string? AccessType { get; set; }
    public bool? ToolCalling { get; set; }
    public bool? Vision { get; set; }
    public bool? Api { get; set; }
    public string? SignupRequirement { get; set; }
    public int? MinRequestsPerDay { get; set; }
    public long? MinContextWindow { get; set; }
    public string? SortBy { get; set; } // "requests", "context", "quality"
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}

/// <summary>Filter parameters for the model database (IDEA §9).</summary>
public class ModelFilter
{
    public string? Query { get; set; }
    public string? Developer { get; set; }
    public string? Modality { get; set; }
    public bool? IsCoding { get; set; }
    public bool? IsReasoning { get; set; }
    public bool? IsVision { get; set; }
    public long? MinContextWindow { get; set; }
    public double? MinParamsB { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}

/// <summary>Filter parameters for the free-tier change history (IDEA §13).</summary>
public class ChangeEventFilter
{
    public string? Window { get; set; } // "24h", "7d", "30d"
    public string? Provider { get; set; }
    public string? Model { get; set; }
    public string? Direction { get; set; } // "increase", "decrease"
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}
