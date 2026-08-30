using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Application user (IDEA §31). Accounts initially optional.
/// </summary>
public class User : BaseEntity
{
    public required string Email { get; set; }

    public string? DisplayName { get; set; }

    public string? PasswordHash { get; set; }

    /// <summary>Reputation level per IDEA §64.</summary>
    public string? ReputationLevel { get; set; } // NewUser, Member, Contributor, TrustedContributor, Moderator

    public int ReputationScore { get; set; }

    public bool IsAdmin { get; set; }

    public ICollection<UserHardwareProfile> HardwareProfiles { get; set; } = new List<UserHardwareProfile>();
    public ICollection<Watchlist> Watchlists { get; set; } = new List<Watchlist>();
    public ICollection<Alert> Alerts { get; set; } = new List<Alert>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<CommunityBenchmark> CommunityBenchmarks { get; set; } = new List<CommunityBenchmark>();
    public ICollection<ForumPost> ForumPosts { get; set; } = new List<ForumPost>();
}
