using AiHub.Api.Services.Verification;
using FluentAssertions;
using Xunit;

namespace AiHub.Api.Tests.Verification;

/// <summary>
/// SnapshotDiff is pure logic — the safety-critical half of the §10 pipeline:
/// it decides what admins see in the review queue, and (just as importantly)
/// what never becomes a candidate at all.
/// </summary>
public class SnapshotDiffTests
{
    private static readonly Guid PmId = Guid.NewGuid();
    private static readonly Guid PlanId = Guid.NewGuid();
    private static readonly Guid OfferId = Guid.NewGuid();

    private static ExistingModelState Existing(
        decimal? input = 0.15m, decimal? output = 0.60m, bool hasOffer = false) => new()
    {
        ProviderModelId = PmId,
        ModelName = "GPT-4o Mini",
        PricingPlanId = PlanId,
        InputUsdPerM = input,
        OutputUsdPerM = output,
        FreeOfferId = hasOffer ? OfferId : null,
    };

    private static SnapshotModel Snap(
        decimal? input = 0.15m, decimal? output = 0.60m,
        bool free = false, int? rpd = null) => new()
    {
        ModelName = "GPT-4o Mini",
        InputUsdPerM = input,
        OutputUsdPerM = output,
        HasFreeTier = free,
        FreeAccessType = free ? "FreeTier" : null,
        FreeRequestsPerDay = rpd,
    };

    [Fact]
    public void Identical_Data_Produces_No_Changes()
    {
        SnapshotDiff.Inspect([Existing()], [Snap()]).Should().BeEmpty();
    }

    [Fact]
    public void Price_Change_Produces_Old_And_New_Values()
    {
        var changes = SnapshotDiff.Inspect([Existing(input: 0.15m)], [Snap(input: 0.16m)]);

        var c = changes.Should().ContainSingle().Subject;
        c.TargetType.Should().Be("PricingPlan");
        c.TargetId.Should().Be(PlanId);
        c.Field.Should().Be("InputCostPerM");
        c.OldValue.Should().Be("0.15");
        c.NewValue.Should().Be("0.16");
    }

    [Fact]
    public void Null_Stored_Price_Is_Not_Overwritten_Automatically()
    {
        // Unknown current price → no reliable diff; stay silent rather than guess.
        SnapshotDiff.Inspect([Existing(input: null)], [Snap(input: 0.16m)])
            .Should().NotContain(c => c.Field == "InputCostPerM");
    }

    [Fact]
    public void New_Free_Tier_Proposes_Add_Offer()
    {
        var changes = SnapshotDiff.Inspect([Existing(hasOffer: false)], [Snap(free: true)]);

        var c = changes.Should().ContainSingle().Subject;
        c.TargetType.Should().Be("FreeOffer");
        c.TargetId.Should().Be(PmId);
        c.Field.Should().Be("add_offer");
    }

    [Fact]
    public void Missing_Free_Tier_In_Snapshot_Never_Proposes_Deletion()
    {
        // A source not listing free access is weak evidence — the offer may be free elsewhere.
        SnapshotDiff.Inspect([Existing(hasOffer: true)], [Snap(free: false)])
            .Should().BeEmpty();
    }

    [Fact]
    public void Unknown_Models_Are_Ignored()
    {
        var snap = new SnapshotModel { ModelName = "Brand New Model 7B", HasFreeTier = true };
        SnapshotDiff.Inspect([Existing()], [snap]).Should().BeEmpty();
    }

    [Fact]
    public void Model_Name_Matching_Is_Case_Insensitive()
    {
        var snap = new SnapshotModel { ModelName = "gpt-4o mini", InputUsdPerM = 0.20m, OutputUsdPerM = 0.60m };
        SnapshotDiff.Inspect([Existing(input: 0.15m)], [snap])
            .Should().ContainSingle(c => c.Field == "InputCostPerM");
    }

    [Fact]
    public void Hyphens_And_Spaces_Are_Equivalent_In_Names()
    {
        // OpenRouter serves "GPT-4o-mini"; our seed stores "GPT-4o Mini".
        var snap = new SnapshotModel { ModelName = "GPT-4o-mini", InputUsdPerM = 0.16m, OutputUsdPerM = 0.60m };
        var changes = SnapshotDiff.Inspect([Existing(input: 0.15m)], [snap]);
        changes.Should().ContainSingle(c => c.Field == "InputCostPerM");
    }
}
