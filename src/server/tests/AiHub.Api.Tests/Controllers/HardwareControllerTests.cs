using AiHub.Api.Controllers;
using AiHub.Api.Services;
using AiHub.Domain;
using AiHub.Domain.Entities;
using AiHub.Shared;
using AiHub.Shared.Dtos;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace AiHub.Api.Tests.Controllers;

public class HardwareControllerTests
{
    [Fact]
    public async Task BestUnder500_ReturnsOkResult()
    {
        var mockSet = new Mock<DbSet<Hardware>>();
        var mockContext = new Mock<ApplicationDbContext>(new DbContextOptions<ApplicationDbContext>());
        mockContext.Setup(c => c.Set<Hardware>()).Returns(mockSet.Object);
        var service = new HardwareService(mockContext.Object);
        var controller = new HardwareController(service);
        var models = new List<HardwareSummaryDto> { new() { Slug = "rtx-3090", Name = "RTX 3090", ApproxPriceUsd = 499m } };
        var result = await controller.BestUnder500();
        result.Result.Should().BeOfType<OkObjectResult>().Subject.StatusCode.Should().Be(200);
    }
}
