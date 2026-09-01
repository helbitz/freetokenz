using AiHub.Domain.Common;

namespace AiHub.Domain.Entities;

/// <summary>
/// A saved hardware configuration for a user (IDEA §32 "My PC").
/// Displayed on model pages as "Your hardware: Excellent fit".
/// </summary>
public class UserHardwareProfile : BaseEntity
{
    public Guid UserId { get; set; }
    public required string Name { get; set; }
    public Guid? PrimaryGpuHardwareId { get; set; }
    public string? GpuText { get; set; }
    public double? VramGb { get; set; }
    public double? RamGb { get; set; }
    public string? CpuText { get; set; }
    public string? OperatingSystem { get; set; }

    public User User { get; set; } = null!;
    public Hardware? PrimaryGpuHardware { get; set; }
}
