namespace AiHub.Shared.Dtos;

// ---- Authentication DTOs (IDEA §63) ----

public class RegisterRequest
{
    public required string Email { get; set; }
    public required string Password { get; set; }
    public string? DisplayName { get; set; }
}

public class LoginRequest
{
    public required string Email { get; set; }
    public required string Password { get; set; }
}

/// <summary>Current-user payload returned by /api/auth/* endpoints.</summary>
public class AuthUserDto
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public string? ReputationLevel { get; set; }
    public int ReputationScore { get; set; }
    public bool IsAdmin { get; set; }
}
