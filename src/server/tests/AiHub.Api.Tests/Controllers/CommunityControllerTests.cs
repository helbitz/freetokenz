using System.Security.Claims;
using AiHub.Api.Controllers;
using AiHub.Api.Services;
using AiHub.Domain;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace AiHub.Api.Tests.Controllers;

/// <summary>
/// Authorization boundary tests for CommunityController (§31): profile reads
/// are owner/admin only. Guards must short-circuit BEFORE touching the
/// database, which keeps these unit tests provider-free.
/// Behaviour with a real database lives in the Testcontainers integration suite.
/// </summary>
public class CommunityControllerTests
{
    private static CommunityController CreateController(Guid? authenticatedUserId)
    {
        var mockContext = new Mock<ApplicationDbContext>(new DbContextOptions<ApplicationDbContext>());
        var service = new CommunityService(mockContext.Object);

        ClaimsPrincipal principal = authenticatedUserId is Guid id
            ? new ClaimsPrincipal(new ClaimsIdentity(
                new[] { new Claim(ClaimTypes.NameIdentifier, id.ToString()) }, "Cookies"))
            : new ClaimsPrincipal(new ClaimsIdentity());

        return new CommunityController(service)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = principal }
            }
        };
    }

    [Fact]
    public async Task GetProfile_Anonymous_ReturnsForbid()
    {
        var controller = CreateController(authenticatedUserId: null);

        var result = await controller.GetProfile(Guid.NewGuid());

        result.Should().BeOfType<ForbidResult>();
    }

    [Fact]
    public async Task GetProfile_OtherUser_ReturnsForbid()
    {
        var controller = CreateController(authenticatedUserId: Guid.NewGuid());

        var result = await controller.GetProfile(Guid.NewGuid()); // someone else's id

        result.Should().BeOfType<ForbidResult>();
    }
}
