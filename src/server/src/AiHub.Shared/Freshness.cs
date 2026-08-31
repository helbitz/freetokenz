namespace AiHub.Shared;

/// <summary>
/// Derives a freshness category from LastVerifiedUtc (IDEA §40):
/// 🟢 &lt;24h, 🟡 1-7d, 🟠 7-30d, 🔴 &gt;30d, ⚪ unknown.
/// </summary>
public static class Freshness
{
    public static string For(DateTime? lastVerifiedUtc)
    {
        if (lastVerifiedUtc is null) return "Unknown";
        var days = (DateTime.UtcNow - lastVerifiedUtc.Value).TotalDays;
        return days switch
        {
            < 1 => "VerifiedLessThan24h",
            < 7 => "Verified1To7Days",
            < 30 => "Verified7To30Days",
            _ => "OlderThan30Days"
        };
    }
}
