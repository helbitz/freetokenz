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
    private int _page = 1;
    /// <summary>1-based page index; values &lt; 1 are clamped to 1 (prevents negative OFFSET).</summary>
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }
    private int _pageSize = 50;
    /// <summary>Clamped to 1..100 so clients can't force full-table loads.</summary>
    public int PageSize { get => _pageSize; set => _pageSize = value < 1 ? 1 : (value > 100 ? 100 : value); }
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
    private int _page = 1;
    /// <summary>1-based page index; values &lt; 1 are clamped to 1 (prevents negative OFFSET).</summary>
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }
    private int _pageSize = 50;
    /// <summary>Clamped to 1..100 so clients can't force full-table loads.</summary>
    public int PageSize { get => _pageSize; set => _pageSize = value < 1 ? 1 : (value > 100 ? 100 : value); }
}

/// <summary>Filter parameters for the free-tier change history (IDEA §13).</summary>
public class ChangeEventFilter
{
    public string? Window { get; set; } // "24h", "7d", "30d"
    public string? Provider { get; set; }
    public string? Model { get; set; }
    public string? Direction { get; set; } // "increase", "decrease"
    private int _page = 1;
    /// <summary>1-based page index; values &lt; 1 are clamped to 1 (prevents negative OFFSET).</summary>
    public int Page { get => _page; set => _page = value < 1 ? 1 : value; }
    private int _pageSize = 50;
    /// <summary>Clamped to 1..100 so clients can't force full-table loads.</summary>
    public int PageSize { get => _pageSize; set => _pageSize = value < 1 ? 1 : (value > 100 ? 100 : value); }
}
