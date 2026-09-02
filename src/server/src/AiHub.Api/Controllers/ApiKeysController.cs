using AiHub.Api.Services;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Primitives;

namespace AiHub.Api.Controllers;

/// <summary>API key management for public API consumers (IDEA §51).</summary>
[ApiController]
[Route("api/keys")]
[Tags("Public API")]
public class ApiKeysController : ControllerBase
{
    private readonly IApiKeyStore _store;

    public ApiKeysController(IApiKeyStore store) => _store = store;

    /// <summary>Create a new API key.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 201)]
    public ActionResult<ApiResponse<ApiKeyRecord>> Create([FromBody] CreateApiKeyRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name) || string.IsNullOrWhiteSpace(req.Email))
            return Ok(ApiResponse<ApiKeyRecord>.Fail("INVALID_REQUEST", "Name and email are required", 400));

        var id = Guid.NewGuid();
        var raw = $"aik_{Guid.NewGuid():N}{Guid.NewGuid():N}";
        var prefix = raw[..8];
        var hash = Convert.ToBase64String(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(raw)));

        var record = new ApiKeyRecord
        {
            Id = id,
            Name = req.Name,
            Prefix = prefix,
            OwnerEmail = req.Email,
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
            ExpiresAt = record.ExpiresAt,
            CreatedAt = record.CreatedAt
        }));
    }

    /// <summary>Get API key metadata (no secret).</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ApiKeyRecord>), 404)]
    public ActionResult<ApiResponse<ApiKeyRecord>> GetById(Guid id)
    {
        foreach (var record in _store.GetAll())
        {
            if (record.Id == id)
            {
                var redacted = new ApiKeyRecord
                {
                    Id = record.Id,
                    Name = record.Name,
                    Prefix = record.Prefix,
                    OwnerEmail = record.OwnerEmail,
                    Revoked = record.Revoked,
                    ExpiresAt = record.ExpiresAt,
                    CreatedAt = record.CreatedAt,
                    StoredHash = string.Empty
                };
                return Ok(ApiResponse<ApiKeyRecord>.Ok(redacted));
            }
        }
        return Ok(ApiResponse<ApiKeyRecord>.Fail("NOT_FOUND", "API key not found", 404));
    }

    /// <summary>Revoke an API key.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 404)]
    public ActionResult<ApiResponse<object>> Revoke(Guid id)
    {
        if (!_store.Revoke(id)) return Ok(ApiResponse<object>.Fail("NOT_FOUND", "API key not found", 404));
        return Ok(ApiResponse<object>.Ok(null!));
    }
}
