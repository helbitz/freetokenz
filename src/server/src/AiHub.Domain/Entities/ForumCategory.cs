using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// Forum category (IDEA §29).
/// </summary>
public class ForumCategory : BaseEntity
{
    public required string Slug { get; set; }

    public required string Name { get; set; }

    public string? Description { get; set; }

    public ICollection<ForumThread> Threads { get; set; } = new List<ForumThread>();
}
