namespace AiHub.Api.Services;

/// <summary>Very simple fixed-window rate limiter for public API endpoints.</summary>
public class RateLimiterService
{
    private const int MaxTrackedClients = 10_000;
    private readonly Dictionary<string, (int Count, DateTime ResetAt)> _windows = new();
    private readonly object _lock = new();
    public int Limit { get; set; } = 60;
    public TimeSpan Window { get; set; } = TimeSpan.FromMinutes(1);

    public bool TryAcquire(string clientKey)
    {
        var now = DateTime.UtcNow;
        lock (_lock)
        {
            // Bound memory: periodically drop expired windows so the dictionary
            // can't grow without limit under IP-spoofed / rotating traffic.
            if (_windows.Count > MaxTrackedClients)
            {
                foreach (var stale in _windows.Where(kv => kv.Value.ResetAt < now).Select(kv => kv.Key).ToList())
                    _windows.Remove(stale);
            }

            if (!_windows.TryGetValue(clientKey, out var window) || window.ResetAt < now)
            {
                window = (0, now.Add(Window));
                _windows[clientKey] = window;
            }

            if (window.Count >= Limit) return false;
            _windows[clientKey] = (window.Count + 1, window.ResetAt);
            return true;
        }
    }
}
