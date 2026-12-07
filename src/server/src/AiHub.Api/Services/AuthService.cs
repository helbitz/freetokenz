using System.Net.Mail;
using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace AiHub.Api.Services;

/// <summary>
/// Cookie-auth account logic (IDEA §63). Uses the existing User entity and the
/// PBKDF2 PasswordHasher — deliberately no ASP.NET Identity dependency: the
/// app needs email+password accounts and an admin flag, nothing more (§31).
/// </summary>
public class AuthService
{
    /// <summary>Minimum accepted password length (IDEA §63).</summary>
    public const int MinPasswordLength = 8;

    private readonly ApplicationDbContext _db;
    private readonly IPasswordHasher _hasher;
    private readonly ILogger<AuthService> _logger;

    public AuthService(ApplicationDbContext db, IPasswordHasher hasher, ILogger<AuthService> logger)
    {
        _db = db;
        _hasher = hasher;
        _logger = logger;
    }

    public async Task<(AuthUserDto? User, string? Error)> RegisterAsync(string email, string password, string? displayName)
    {
        var normalized = NormalizeEmail(email);
        if (normalized is null)
            return (null, "A valid email address is required.");
        if (string.IsNullOrEmpty(password) || password.Length < MinPasswordLength)
            return (null, $"Password must be at least {MinPasswordLength} characters.");

        if (await _db.Users.AnyAsync(u => u.Email == normalized))
            return (null, "An account with this email already exists.");

        var user = new User
        {
            Email = normalized,
            DisplayName = string.IsNullOrWhiteSpace(displayName) ? null : displayName.Trim(),
            PasswordHash = _hasher.HashPassword(password),
            ReputationLevel = "NewUser",
            ReputationScore = 0,
            IsAdmin = false
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return (ToDto(user), null);
    }

    /// <summary>Returns null on ANY credential failure — same error for unknown email
    /// and wrong password, so the endpoint cannot be used to enumerate accounts.</summary>
    public async Task<AuthUserDto?> LoginAsync(string email, string password)
    {
        var normalized = NormalizeEmail(email);
        if (normalized is null || string.IsNullOrEmpty(password))
            return null;

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == normalized);
        if (user is null || user.PasswordHash is null || !_hasher.VerifyPassword(user.PasswordHash, password))
            return null;

        return ToDto(user);
    }

    public async Task<AuthUserDto?> GetByIdAsync(Guid id)
    {
        var user = await _db.Users.FindAsync(id);
        return user is null ? null : ToDto(user);
    }

    /// <summary>
    /// Bootstraps the first admin from Auth:AdminEmail / Auth:AdminPassword
    /// configuration (env vars Auth__AdminEmail / Auth__AdminPassword). No-op
    /// when unset or when an account for that email already exists — call it
    /// once at startup before serving traffic.
    /// </summary>
    public async Task BootstrapAdminAsync(IConfiguration config)
    {
        var email = NormalizeEmail(config["Auth:AdminEmail"] ?? "");
        var password = config["Auth:AdminPassword"];

        if (email is null || string.IsNullOrEmpty(password))
            return; // not configured — nothing to do

        var existing = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (existing is not null)
        {
            if (!existing.IsAdmin)
            {
                existing.IsAdmin = true;
                await _db.SaveChangesAsync();
                _logger.LogInformation("Bootstrapped admin flag for {Email}", email);
            }
            return;
        }

        _db.Users.Add(new User
        {
            Email = email,
            DisplayName = "Administrator",
            PasswordHash = _hasher.HashPassword(password),
            ReputationLevel = "TrustedContributor",
            ReputationScore = 0,
            IsAdmin = true
        });
        await _db.SaveChangesAsync();
        _logger.LogWarning("Bootstrapped admin account {Email} from configuration. Remove Auth__AdminPassword once signed in.", email);
    }

    public static AuthUserDto ToDto(User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        DisplayName = user.DisplayName,
        ReputationLevel = user.ReputationLevel,
        ReputationScore = user.ReputationScore,
        IsAdmin = user.IsAdmin
    };

    /// <summary>Lower-cases valid addresses; null when invalid. Emails are stored normalized.</summary>
    public static string? NormalizeEmail(string? email)
    {
        if (string.IsNullOrWhiteSpace(email)) return null;
        var trimmed = email.Trim();
        try
        {
            var addr = new MailAddress(trimmed);
            return addr.Address.ToLowerInvariant();
        }
        catch (FormatException)
        {
            return null;
        }
    }
}
