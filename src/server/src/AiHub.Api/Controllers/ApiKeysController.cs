using AiHub.Api;
using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AiHub.Api.Controllers;

/// <summary>
/// API key management for public API consumers (IDEA §51). Requires a signed-in
/// account; keys are owned by the creator, and only the owner (or an admin)
/// can read or revoke them. The store is still in-memory — ownership and the
/// owner link are the groundwork for persisting keys.
/// </summary>
[ApiController]
[Route("api/keys")]
[Tags("Public API")]
[Authorize]
public class ApiKeysController : ControllerBase
{
    private readonly IApiKeyStore _store;

    public ApiKeysController(IApiKeyStore store) => _store = store;

    /// <summary>Create a new API key (owned by the signed-in account).</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 201)]
    public ActionResult<ApiResponse<ApiKeyRecord>> Create([FromBody] CreateApiKeyRequest req)
    {
        var ownerId = User.UserId();
        var ownerEmail = User.Email();
        if (ownerId is null || string.IsNullOrWhiteSpace(ownerEmail))
            return Unauthorized(ApiResponse<ApiKeyRecord>.Fail("INVALID_SESSION", "A valid session is required", 401));

        if (string.IsNullOrWhiteSpace(req.Name))
            return BadRequest(ApiResponse<ApiKeyRecord>.Fail("INVALID_REQUEST", "Name is required", 400));

        var id = Guid.NewGuid();
        var raw = $"aik_{Guid.NewGuid():N}{Guid.NewGuid():N}";
        var prefix = raw[..8];
        var hash = Convert.ToBase64String(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(raw)));

        var record = new ApiKeyRecord
        {
            Id = id,
            Name = req.Name,
            Prefix = prefix,
            // Ownership comes from the session, never from the request body.
            OwnerEmail = ownerEmail,
            OwnerUserId = ownerId,
            ExpiresAt = req.ExpiresAt ?? DateTimeOffset.UtcNow.AddYears(1),
            CreatedAt = DateTimeOffset.UtcNow,
            StoredHash = hash
        };

        _store.Add(record);

        return CreatedAtAction(nameof(GetById), new { id }, ApiResponse<ApiKeyRecord>.Ok(new ApiKeyRecord
        {
            Id = record.Id,
            Name = record.Name,
            Prefix = record.Prefix,
            OwnerEmail = record.OwnerEmail,
            OwnerUserId = record.OwnerUserId,
            ExpiresAt = record.ExpiresAt,
            CreatedAt = record.CreatedAt,
            // The raw secret is returned exactly once, here. It is never persisted.
            Secret = raw
        }));
    }

    /// <summary>Get API key metadata (no secret). Owner or admin only.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 404)]
    public IActionResult GetById(Guid id)
    {
        var record = _store.GetAll().FirstOrDefault(r => r.Id == id);
        if (record is null) return Ok(ApiResponse<ApiKeyRecord>.Fail("NOT_FOUND", "API key not found", 404));
        if (!CanManage(record)) return Forbid();

        return Ok(ApiResponse<ApiKeyRecord>.Ok(new ApiKeyRecord
        {
            Id = record.Id,
            Name = record.Name,
            Prefix = record.Prefix,
            OwnerEmail = record.OwnerEmail,
            OwnerUserId = record.OwnerUserId,
            Revoked = record.Revoked,
            ExpiresAt = record.ExpiresAt,
            CreatedAt = record.CreatedAt,
            // The hash never leaves the store.
            StoredHash = string.Empty
        }));
    }

    /// <summary>Revoke an API key. Owner or admin only.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 404)]
    public IActionResult Revoke(Guid id)
    {
        var record = _store.GetAll().FirstOrDefault(r => r.Id == id);
        if (record is null) return Ok(ApiResponse<object>.Fail("NOT_FOUND", "API key not found", 404));
        if (!CanManage(record)) return Forbid();

        if (!_store.Revoke(id)) return Ok(ApiResponse<object>.Fail("NOT_FOUND", "API key not found", 404));
        return Ok(ApiResponse<object>.Ok(null!));
    }

    /// <summary>Legacy keys created before accounts exist (no OwnerUserId) stay admin-managed.</summary>
    private bool CanManage(ApiKeyRecord record) =>
        User.IsAdmin() || (record.OwnerUserId is not null && record.OwnerUserId == User.UserId());
}
