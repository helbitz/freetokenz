using AiHub.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace AiHub.Domain.Migrations;

/// <summary>
/// Design-time factory so EF Core tools can build the context without the
/// ASP.NET Core host (used by `dotnet ef migrations add`).
/// </summary>
public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
        var connection = Environment.GetEnvironmentVariable("ConnectionStrings__PostgreSQL")
            ?? "Host=localhost;Database=aihub;Username=aihub;Password=aihub_dev_local";
        optionsBuilder.UseNpgsql(connection);
        return new ApplicationDbContext(optionsBuilder.Options);
    }
}
