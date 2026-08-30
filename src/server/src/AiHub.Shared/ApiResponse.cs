namespace AiHub.Shared;

/// <summary>
/// Standard envelope for all API responses (Phase 0.2b design).
/// Wraps data, pagination, freshness timestamp, and provenance metadata.
/// </summary>
public class ApiResponse<T>
{
    public bool Success { get; init; } = true;

    public T? Data { get; init; }

    public ApiError? Error { get; init; }

    public PaginationMeta? Pagination { get; init; }

    /// <summary>UTC timestamp the response was generated (for freshness display).</summary>
    public DateTime GeneratedAtUtc { get; init; } = DateTime.UtcNow;

    public static ApiResponse<T> Ok(T data, PaginationMeta? pagination = null)
        => new() { Success = true, Data = data, Pagination = pagination };

    public static ApiResponse<T> Fail(string code, string message, int status = 400)
        => new() { Success = false, Error = new ApiError(code, message, status) };
}

public class ApiError
{
    public string Code { get; }
    public string Message { get; }
    public int Status { get; }

    public ApiError(string code, string message, int status)
    {
        Code = code;
        Message = message;
        Status = status;
    }
}

/// <summary>Pagination metadata returned with list endpoints.</summary>
public class PaginationMeta
{
    public int Page { get; init; }
    public int PageSize { get; init; }
    public int TotalItems { get; init; }
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalItems / (double)PageSize);
}
