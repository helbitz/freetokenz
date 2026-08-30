using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Forum post/reply (IDEA §29).
/// </summary>
public class ForumPost : BaseEntity
{
    public Guid ForumThreadId { get; set; }

    public Guid? AuthorUserId { get; set; }

    public string? Body { get; set; }

    public int Upvotes { get; set; }

    public bool IsAcceptedAnswer { get; set; }

    public ForumThread ForumThread { get; set; } = null!;
    public User? AuthorUser { get; set; }
}
