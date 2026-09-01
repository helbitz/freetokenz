namespace AiHub.Shared.Dtos;

public class SnapshotDto
{
    public int FreeModelsCount { get; set; }
    public int ProvidersCount { get; set; }
    public int FreeOffersCount { get; set; }
    public int UpdatedTodayCount { get; set; }
    public int PricingChangesThisWeekCount { get; set; }
    public int LatestNewsCount { get; set; }
}

/// <summary>Aggregates all homepage data (snapshot + featured + recent + popular + spotlight) into one API call.</summary>
public class HomeDto
{
    public SnapshotDto Snapshot { get; set; } = new();
    public List<FreeOfferSummaryDto> FeaturedFreeOffers { get; set; } = new();
    public List<ChangeEventDto> RecentChanges { get; set; } = new();
    public List<ModelSummaryDto> PopularModels { get; set; } = new();
    public ModelSummaryDto? LocalSpotlight { get; set; }
    public List<NewsSummaryDto> LatestNews { get; set; } = new();
}