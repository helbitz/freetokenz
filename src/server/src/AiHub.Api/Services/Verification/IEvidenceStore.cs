namespace AiHub.Api.Services.Verification;

/// <summary>
/// Keeps the raw payload each verification run was based on, so every
/// CandidateChange is reproducible and auditable (IDEA §38 provenance).
/// </summary>
public interface IEvidenceStore
{
    Task StoreAsync(string adapterId, string rawJson, CancellationToken ct);
}

/// <summary>
/// Filesystem evidence store (default: {ContentRoot}/App_Data/evidence).
/// Swap for a MinIO/S3-backed implementation when the object store lands —
/// same interface, same call sites.
/// </summary>
public sealed class FileEvidenceStore : IEvidenceStore
{
    private readonly string _root;

    public FileEvidenceStore(IConfiguration config, IHostEnvironment env)
    {
        var configured = config["Verification:EvidencePath"];
        _root = Path.IsPathRooted(configured)
            ? configured
            : Path.Combine(env.ContentRootPath, configured ?? "App_Data/evidence");
    }

    public async Task StoreAsync(string adapterId, string rawJson, CancellationToken ct)
    {
        var dir = Path.Combine(_root, adapterId);
        Directory.CreateDirectory(dir);
        var file = Path.Combine(dir, $"{DateTime.UtcNow:yyyyMMdd'T'HHmmss'Z'}.json");
        await File.WriteAllTextAsync(file, rawJson, ct);
    }
}
