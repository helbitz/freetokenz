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

public class ModelsControllerTests
{
    [Fact]
    public async Task List_ReturnsOkResult_WithModels()
    {
        var mockSet = new Mock<DbSet<Model>>();
        var mockContext = new Mock<ApplicationDbContext>(new DbContextOptions<ApplicationDbContext>());
        mockContext.Setup(c => c.Set<Model>()).Returns(mockSet.Object);
        var service = new ModelService(mockContext.Object);
        var controller = new ModelsController(service);
        var pagedResult = new PagedResult<ModelSummaryDto>(new List<ModelSummaryDto> { new() { Slug = "gpt-4o", Name = "GPT-4o" } }, 1, 1, 1);
        var result = await controller.List(null, null, null, null, null, null, null, 1, 50);
        result.Result.Should().BeOfType<OkObjectResult>().Subject.StatusCode.Should().Be(200);
    }
}
