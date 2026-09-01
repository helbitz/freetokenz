using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A wiki/encyclopedia entry (IDEA §28): evergreen technical definitions.
/// </summary>
public class WikiEntry : BaseEntity
{
    public required string Slug { get; set; }
    public required string Term { get; set; }
    public string? Definition { get; set; }
    public string? Category { get; set; } // Algorithms, Formats, Concepts, Tools
    public ICollection<string> SeeAlso { get; set; } = new List<string>();
}