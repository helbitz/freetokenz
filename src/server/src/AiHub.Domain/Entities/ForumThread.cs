using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Forum thread (IDEA §29).
/// </summary>
public class ForumThread : BaseEntity
{
    public Guid ForumCategoryId { get; set; }

    public Guid? AuthorUserId { get; set; }

    public required string Title { get; set; }

    public string? Body { get; set; }

    public int Upvotes { get; set; }

    public bool IsResolved { get; set; }

    public ForumCategory ForumCategory { get; set; } = null!;
    public User? AuthorUser { get; set; }
    public ICollection<ForumPost> Posts { get; set; } = new List<ForumPost>();
}
