namespace AiHub.Api.Services;

using AiHub.Shared.Dtos;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Primitives;

/// <summary>
/// Simple in-memory API key store for Public API auth (IDEA §51).
/// Replace with a persisted store in production if needed.
/// </summary>
public interface IApiKeyStore
{
    bool TryValidate(string rawKey, out ApiKeyRecord? record);
    IReadOnlyList<ApiKeyRecord> GetAll();
    void Add(ApiKeyRecord record);
    bool Revoke(Guid id);
}

public class InMemoryApiKeyStore : IApiKeyStore
{
    private static readonly Dictionary<Guid, ApiKeyRecord> _keys = new();
    private static readonly object _lock = new();

    public bool TryValidate(string? rawKey, out ApiKeyRecord? record)
    {
        record = null;
        if (string.IsNullOrWhiteSpace(rawKey)) return false;

        var providedHash = Convert.ToBase64String(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(rawKey)));

        lock (_lock)
        {
            foreach (var kv in _keys)
            {
                if (kv.Value.Revoked || kv.Value.ExpiresAt <= DateTimeOffset.UtcNow) continue;
                if (kv.Value.StoredHash == providedHash)
                {
                    record = kv.Value;
                    return true;
                }
            }
        }
        return false;
    }

    public IReadOnlyList<ApiKeyRecord> GetAll()
    {
        lock (_lock) return _keys.Values.ToList();
    }

    public void Add(ApiKeyRecord record)
    {
        lock (_lock) _keys[record.Id] = record;
    }

    public bool Revoke(Guid id)
    {
        lock (_lock)
        {
            if (!_keys.TryGetValue(id, out var record)) return false;
            record.Revoked = true;
            return true;
        }
    }
}
