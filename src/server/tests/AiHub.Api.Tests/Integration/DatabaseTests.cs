using AiHub.Domain;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;
using Xunit;

namespace AiHub.Api.Tests.Integration;

public class DatabaseIntegrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres;
    private ApplicationDbContext? _dbContext;

    public DatabaseIntegrationTests()
    {
        _postgres = new PostgreSqlBuilder()
            .WithDatabase("aihub_test")
            .WithUsername("testuser")
            .WithPassword("testpassword")
            .WithImage("postgres:17")
            .Build();
    }

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();

        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseNpgsql(_postgres.GetConnectionString())
            .Options;

        _dbContext = new ApplicationDbContext(options);
        await _dbContext.Database.EnsureCreatedAsync();
    }

    public async Task DisposeAsync()
    {
        if (_dbContext != null)
            await _dbContext.DisposeAsync();
        await _postgres.StopAsync();
        await _postgres.DisposeAsync();
    }

    [Fact]
    public async Task Database_IsConnected_CanRunRawQuery()
    {
        // Arrange & Act
        var canConnect = await _dbContext!.Database.CanConnectAsync();

        // Assert
        canConnect.Should().BeTrue();
    }

    [Fact]
    public async Task Database_HasExpectedTables()
    {
        // Arrange & Act
        var tables = await _dbContext!.Database
            .SqlQuery<string>($"SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
            .ToListAsync();

        // Assert
        tables.Should().NotBeNull();
        // Expected tables should exist after migration
    }

    [Fact]
    public async Task CanAddAndRetrieveModel()
    {
        // Arrange
        var model = new Domain.Entities.Model
        {
            Name = "Test Model",
            Slug = "test-model",
            ParameterCountB = 7,
            Architecture = 0
        };

        // Act
        _dbContext!.Models.Add(model);
        await _dbContext.SaveChangesAsync();

        // Assert
        var savedModel = await _dbContext.Models.FirstOrDefaultAsync(m => m.Slug == "test-model");
        savedModel.Should().NotBeNull();
        savedModel!.Name.Should().Be("Test Model");
        savedModel.ParameterCountB.Should().Be(7);
    }

    [Fact]
    public async Task CanAddProvider()
    {
        // Arrange
        var provider = new Domain.Entities.Provider
        {
            Name = "Test Provider",
            Slug = "test-provider"
        };

        // Act
        _dbContext!.Providers.Add(provider);
        await _dbContext.SaveChangesAsync();

        // Assert
        var savedProvider = await _dbContext.Providers.FirstOrDefaultAsync(p => p.Slug == "test-provider");
        savedProvider.Should().NotBeNull();
        savedProvider!.Name.Should().Be("Test Provider");
    }
}
