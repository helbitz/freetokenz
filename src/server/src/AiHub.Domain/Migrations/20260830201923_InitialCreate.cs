using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AiHub.Domain.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Agents",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: true),
                    SupportsLocalModels = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsCloudModels = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsToolCalling = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsBrowserControl = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsShellAccess = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsFileAccess = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsMultiAgent = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsMcp = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsMemory = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsRag = table.Column<bool>(type: "boolean", nullable: false),
                    RequiresHumanApproval = table.Column<bool>(type: "boolean", nullable: false),
                    IsOpenSource = table.Column<bool>(type: "boolean", nullable: false),
                    License = table.Column<string>(type: "text", nullable: true),
                    HasSafetyNote = table.Column<bool>(type: "boolean", nullable: false),
                    CommunityRating = table.Column<double>(type: "double precision", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Agents", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Benchmarks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Benchmarks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Capabilities",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Capabilities", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ForumCategories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ForumCategories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Hardware",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Manufacturer = table.Column<string>(type: "text", nullable: true),
                    Kind = table.Column<string>(type: "text", nullable: true),
                    VramGb = table.Column<double>(type: "double precision", nullable: true),
                    MemoryBandwidthGbps = table.Column<double>(type: "double precision", nullable: true),
                    Architecture = table.Column<string>(type: "text", nullable: true),
                    SupportsFp16 = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsBf16 = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsTensor = table.Column<bool>(type: "boolean", nullable: false),
                    TypicalPowerW = table.Column<double>(type: "double precision", nullable: true),
                    MultiGpuNotes = table.Column<string>(type: "text", nullable: true),
                    ApproxPriceUsd = table.Column<decimal>(type: "numeric", nullable: true),
                    PriceVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Hardware", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ModelFormats",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelFormats", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Models",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Developer = table.Column<string>(type: "text", nullable: true),
                    Family = table.Column<string>(type: "text", nullable: true),
                    ReleaseDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Architecture = table.Column<int>(type: "integer", nullable: false),
                    ParameterCountB = table.Column<double>(type: "double precision", nullable: true),
                    ActiveParametersB = table.Column<double>(type: "double precision", nullable: true),
                    ContextWindow = table.Column<long>(type: "bigint", nullable: true),
                    Modalities = table.Column<int>(type: "integer", nullable: false),
                    License = table.Column<string>(type: "text", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Models", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "NewsArticles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Title = table.Column<string>(type: "text", nullable: false),
                    Summary = table.Column<string>(type: "text", nullable: true),
                    ContentMarkdown = table.Column<string>(type: "text", nullable: true),
                    Category = table.Column<string>(type: "text", nullable: true),
                    WhyUsersCare = table.Column<string>(type: "text", nullable: true),
                    WhoIsAffected = table.Column<string>(type: "text", nullable: true),
                    TechnicalDetails = table.Column<string>(type: "text", nullable: true),
                    PublishedDate = table.Column<DateOnly>(type: "date", nullable: true),
                    MetaDescription = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NewsArticles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Providers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Website = table.Column<string>(type: "text", nullable: true),
                    ApiBaseUrl = table.Column<string>(type: "text", nullable: true),
                    LogoStorageKey = table.Column<string>(type: "text", nullable: true),
                    FreeTierSummary = table.Column<string>(type: "text", nullable: true),
                    ApiCompatible = table.Column<bool>(type: "boolean", nullable: false),
                    OpenAiCompatible = table.Column<bool>(type: "boolean", nullable: false),
                    ReliabilityScore = table.Column<int>(type: "integer", nullable: true),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Providers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Quantizations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Format = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Quantizations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Runtimes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    SupportsWindows = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsLinux = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsMacos = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsNvidia = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsAmd = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsIntel = table.Column<bool>(type: "boolean", nullable: false),
                    SupportsAppleSilicon = table.Column<bool>(type: "boolean", nullable: false),
                    MultiGpu = table.Column<bool>(type: "boolean", nullable: false),
                    ToolCalling = table.Column<bool>(type: "boolean", nullable: false),
                    InstallationDifficulty = table.Column<int>(type: "integer", nullable: false),
                    GitHubUrl = table.Column<string>(type: "text", nullable: true),
                    DocsUrl = table.Column<string>(type: "text", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Runtimes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Sources",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Url = table.Column<string>(type: "text", nullable: false),
                    Type = table.Column<string>(type: "text", nullable: false),
                    DiscoveredAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VerifiedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    VerificationMethod = table.Column<string>(type: "text", nullable: true),
                    ReviewerUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sources", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Tools",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: true),
                    IsFreeOrOpenSource = table.Column<bool>(type: "boolean", nullable: false),
                    IsLocal = table.Column<bool>(type: "boolean", nullable: false),
                    IsCloud = table.Column<bool>(type: "boolean", nullable: false),
                    SupportedModels = table.Column<string>(type: "text", nullable: true),
                    OperatingSystem = table.Column<string>(type: "text", nullable: true),
                    License = table.Column<string>(type: "text", nullable: true),
                    PricingText = table.Column<string>(type: "text", nullable: true),
                    MainCapabilities = table.Column<string>(type: "text", nullable: true),
                    CommunityRating = table.Column<double>(type: "double precision", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tools", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Tutorials",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "text", nullable: false),
                    Title = table.Column<string>(type: "text", nullable: false),
                    Summary = table.Column<string>(type: "text", nullable: true),
                    ContentMarkdown = table.Column<string>(type: "text", nullable: true),
                    Difficulty = table.Column<string>(type: "text", nullable: true),
                    EstimatedTime = table.Column<string>(type: "text", nullable: true),
                    RequiredHardware = table.Column<string>(type: "text", nullable: true),
                    OperatingSystem = table.Column<string>(type: "text", nullable: true),
                    SoftwareVersions = table.Column<string>(type: "text", nullable: true),
                    ModelsTested = table.Column<string>(type: "text", nullable: true),
                    LastTested = table.Column<DateOnly>(type: "date", nullable: true),
                    MetaDescription = table.Column<string>(type: "text", nullable: true),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tutorials", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Email = table.Column<string>(type: "text", nullable: false),
                    DisplayName = table.Column<string>(type: "text", nullable: true),
                    PasswordHash = table.Column<string>(type: "text", nullable: true),
                    ReputationLevel = table.Column<string>(type: "text", nullable: true),
                    ReputationScore = table.Column<int>(type: "integer", nullable: false),
                    IsAdmin = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "BenchmarkResults",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BenchmarkId = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    Score = table.Column<double>(type: "double precision", nullable: true),
                    Unit = table.Column<string>(type: "text", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BenchmarkResults", x => x.Id);
                    table.ForeignKey(
                        name: "FK_BenchmarkResults_Benchmarks_BenchmarkId",
                        column: x => x.BenchmarkId,
                        principalTable: "Benchmarks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_BenchmarkResults_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelCapabilities",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    CapabilityId = table.Column<Guid>(type: "uuid", nullable: false),
                    Score = table.Column<double>(type: "double precision", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelCapabilities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ModelCapabilities_Capabilities_CapabilityId",
                        column: x => x.CapabilityId,
                        principalTable: "Capabilities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelCapabilities_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelVersions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    VersionTag = table.Column<string>(type: "text", nullable: false),
                    ReleaseDate = table.Column<DateOnly>(type: "date", nullable: true),
                    ParameterCountB = table.Column<double>(type: "double precision", nullable: true),
                    ActiveParametersB = table.Column<double>(type: "double precision", nullable: true),
                    ContextWindow = table.Column<long>(type: "bigint", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelVersions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ModelVersions_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelNewsArticle",
                columns: table => new
                {
                    ModelsId = table.Column<Guid>(type: "uuid", nullable: false),
                    NewsArticlesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelNewsArticle", x => new { x.ModelsId, x.NewsArticlesId });
                    table.ForeignKey(
                        name: "FK_ModelNewsArticle_Models_ModelsId",
                        column: x => x.ModelsId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelNewsArticle_NewsArticles_NewsArticlesId",
                        column: x => x.NewsArticlesId,
                        principalTable: "NewsArticles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProviderModels",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsAvailable = table.Column<bool>(type: "boolean", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderModels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProviderModels_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProviderModels_Providers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "Providers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelQuantizations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    QuantizationId = table.Column<Guid>(type: "uuid", nullable: false),
                    BitsPerWeight = table.Column<int>(type: "integer", nullable: true),
                    EstimatedWeightMemoryGb = table.Column<double>(type: "double precision", nullable: true),
                    EstimatedVramGb = table.Column<double>(type: "double precision", nullable: true),
                    EstimatedRamGb = table.Column<double>(type: "double precision", nullable: true),
                    Confidence = table.Column<int>(type: "integer", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelQuantizations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ModelQuantizations_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelQuantizations_Quantizations_QuantizationId",
                        column: x => x.QuantizationId,
                        principalTable: "Quantizations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelRuntimes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    RuntimeId = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelFormatId = table.Column<Guid>(type: "uuid", nullable: true),
                    IsSupported = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelRuntimes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ModelRuntimes_ModelFormats_ModelFormatId",
                        column: x => x.ModelFormatId,
                        principalTable: "ModelFormats",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ModelRuntimes_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelRuntimes_Runtimes_RuntimeId",
                        column: x => x.RuntimeId,
                        principalTable: "Runtimes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelSource",
                columns: table => new
                {
                    ModelsId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelSource", x => new { x.ModelsId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_ModelSource_Models_ModelsId",
                        column: x => x.ModelsId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "NewsArticleSource",
                columns: table => new
                {
                    NewsArticlesId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NewsArticleSource", x => new { x.NewsArticlesId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_NewsArticleSource_NewsArticles_NewsArticlesId",
                        column: x => x.NewsArticlesId,
                        principalTable: "NewsArticles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_NewsArticleSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProviderSource",
                columns: table => new
                {
                    ProvidersId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProviderSource", x => new { x.ProvidersId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_ProviderSource_Providers_ProvidersId",
                        column: x => x.ProvidersId,
                        principalTable: "Providers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProviderSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ModelTutorial",
                columns: table => new
                {
                    ModelsId = table.Column<Guid>(type: "uuid", nullable: false),
                    TutorialsId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ModelTutorial", x => new { x.ModelsId, x.TutorialsId });
                    table.ForeignKey(
                        name: "FK_ModelTutorial_Models_ModelsId",
                        column: x => x.ModelsId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ModelTutorial_Tutorials_TutorialsId",
                        column: x => x.TutorialsId,
                        principalTable: "Tutorials",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Alerts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Condition = table.Column<string>(type: "text", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: true),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: true),
                    EmailEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    BrowserEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    DiscordEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    TelegramEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false),
                    LastTriggeredUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Alerts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Alerts_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Alerts_Providers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "Providers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Alerts_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "CommunityBenchmarks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    HardwareId = table.Column<Guid>(type: "uuid", nullable: true),
                    QuantizationId = table.Column<Guid>(type: "uuid", nullable: true),
                    RuntimeId = table.Column<Guid>(type: "uuid", nullable: true),
                    HardwareText = table.Column<string>(type: "text", nullable: true),
                    QuantizationText = table.Column<string>(type: "text", nullable: true),
                    RuntimeText = table.Column<string>(type: "text", nullable: true),
                    ModelVersionText = table.Column<string>(type: "text", nullable: true),
                    ContextLength = table.Column<long>(type: "bigint", nullable: true),
                    BatchSize = table.Column<int>(type: "integer", nullable: true),
                    PromptEvaluation = table.Column<string>(type: "text", nullable: true),
                    TokensPerSecond = table.Column<double>(type: "double precision", nullable: true),
                    PromptProcessingSpeed = table.Column<double>(type: "double precision", nullable: true),
                    TimeToFirstTokenMs = table.Column<double>(type: "double precision", nullable: true),
                    TrustScore = table.Column<int>(type: "integer", nullable: true),
                    IsApproved = table.Column<bool>(type: "boolean", nullable: false),
                    SubmittedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CommunityBenchmarks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CommunityBenchmarks_Hardware_HardwareId",
                        column: x => x.HardwareId,
                        principalTable: "Hardware",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_CommunityBenchmarks_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CommunityBenchmarks_Quantizations_QuantizationId",
                        column: x => x.QuantizationId,
                        principalTable: "Quantizations",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_CommunityBenchmarks_Runtimes_RuntimeId",
                        column: x => x.RuntimeId,
                        principalTable: "Runtimes",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_CommunityBenchmarks_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ForumThreads",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ForumCategoryId = table.Column<Guid>(type: "uuid", nullable: false),
                    AuthorUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    Title = table.Column<string>(type: "text", nullable: false),
                    Body = table.Column<string>(type: "text", nullable: true),
                    Upvotes = table.Column<int>(type: "integer", nullable: false),
                    IsResolved = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ForumThreads", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ForumThreads_ForumCategories_ForumCategoryId",
                        column: x => x.ForumCategoryId,
                        principalTable: "ForumCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ForumThreads_Users_AuthorUserId",
                        column: x => x.AuthorUserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Reviews",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: true),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: true),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: true),
                    ToolId = table.Column<Guid>(type: "uuid", nullable: true),
                    AgentId = table.Column<Guid>(type: "uuid", nullable: true),
                    RuntimeId = table.Column<Guid>(type: "uuid", nullable: true),
                    ModelQuality = table.Column<double>(type: "double precision", nullable: true),
                    Coding = table.Column<double>(type: "double precision", nullable: true),
                    Reasoning = table.Column<double>(type: "double precision", nullable: true),
                    Speed = table.Column<double>(type: "double precision", nullable: true),
                    Reliability = table.Column<double>(type: "double precision", nullable: true),
                    WouldRecommend = table.Column<bool>(type: "boolean", nullable: false),
                    HardwareText = table.Column<string>(type: "text", nullable: true),
                    ProviderText = table.Column<string>(type: "text", nullable: true),
                    RuntimeText = table.Column<string>(type: "text", nullable: true),
                    DateTested = table.Column<DateOnly>(type: "date", nullable: true),
                    Body = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Reviews", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Reviews_Agents_AgentId",
                        column: x => x.AgentId,
                        principalTable: "Agents",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Reviews_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Reviews_Providers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "Providers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Reviews_Runtimes_RuntimeId",
                        column: x => x.RuntimeId,
                        principalTable: "Runtimes",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Reviews_Tools_ToolId",
                        column: x => x.ToolId,
                        principalTable: "Tools",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Reviews_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "UserHardwareProfiles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    PrimaryGpuHardwareId = table.Column<Guid>(type: "uuid", nullable: true),
                    GpuText = table.Column<string>(type: "text", nullable: true),
                    VramGb = table.Column<double>(type: "double precision", nullable: true),
                    RamGb = table.Column<double>(type: "double precision", nullable: true),
                    CpuText = table.Column<string>(type: "text", nullable: true),
                    OperatingSystem = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserHardwareProfiles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserHardwareProfiles_Hardware_PrimaryGpuHardwareId",
                        column: x => x.PrimaryGpuHardwareId,
                        principalTable: "Hardware",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_UserHardwareProfiles_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "BenchmarkResultSource",
                columns: table => new
                {
                    BenchmarkResultsId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BenchmarkResultSource", x => new { x.BenchmarkResultsId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_BenchmarkResultSource_BenchmarkResults_BenchmarkResultsId",
                        column: x => x.BenchmarkResultsId,
                        principalTable: "BenchmarkResults",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_BenchmarkResultSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "FreeOffers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    AccessType = table.Column<string>(type: "text", nullable: false),
                    SignupRequirement = table.Column<string>(type: "text", nullable: false),
                    Channels = table.Column<int>(type: "integer", nullable: false),
                    Capabilities = table.Column<int>(type: "integer", nullable: false),
                    RequestsPerMinute = table.Column<int>(type: "integer", nullable: true),
                    RequestsPerDay = table.Column<int>(type: "integer", nullable: true),
                    RequestsPerMonth = table.Column<int>(type: "integer", nullable: true),
                    InputTokensPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    OutputTokensPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    CreditsPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    ContextWindow = table.Column<long>(type: "bigint", nullable: true),
                    RequiresPaymentMethod = table.Column<bool>(type: "boolean", nullable: false),
                    RateLimited = table.Column<bool>(type: "boolean", nullable: false),
                    Restrictions = table.Column<string>(type: "text", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FreeOffers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_FreeOffers_ProviderModels_ProviderModelId",
                        column: x => x.ProviderModelId,
                        principalTable: "ProviderModels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PricingPlans",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderModelId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    InputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    OutputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    CachedInputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    BatchCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    HasFreeTier = table.Column<bool>(type: "boolean", nullable: false),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    LastVerifiedUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PricingPlans", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PricingPlans_ProviderModels_ProviderModelId",
                        column: x => x.ProviderModelId,
                        principalTable: "ProviderModels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ForumPosts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ForumThreadId = table.Column<Guid>(type: "uuid", nullable: false),
                    AuthorUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    Body = table.Column<string>(type: "text", nullable: true),
                    Upvotes = table.Column<int>(type: "integer", nullable: false),
                    IsAcceptedAnswer = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ForumPosts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ForumPosts_ForumThreads_ForumThreadId",
                        column: x => x.ForumThreadId,
                        principalTable: "ForumThreads",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ForumPosts_Users_AuthorUserId",
                        column: x => x.AuthorUserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "FreeOfferSource",
                columns: table => new
                {
                    FreeOffersId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FreeOfferSource", x => new { x.FreeOffersId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_FreeOfferSource_FreeOffers_FreeOffersId",
                        column: x => x.FreeOffersId,
                        principalTable: "FreeOffers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_FreeOfferSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "FreeTierSnapshots",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    FreeOfferId = table.Column<Guid>(type: "uuid", nullable: false),
                    RequestsPerMinute = table.Column<int>(type: "integer", nullable: true),
                    RequestsPerDay = table.Column<int>(type: "integer", nullable: true),
                    RequestsPerMonth = table.Column<int>(type: "integer", nullable: true),
                    InputTokensPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    OutputTokensPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    CreditsPerMonth = table.Column<long>(type: "bigint", nullable: true),
                    AccessType = table.Column<int>(type: "integer", nullable: false),
                    SnapshotAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Confidence = table.Column<int>(type: "integer", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FreeTierSnapshots", x => x.Id);
                    table.ForeignKey(
                        name: "FK_FreeTierSnapshots_FreeOffers_FreeOfferId",
                        column: x => x.FreeOfferId,
                        principalTable: "FreeOffers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ChangeEvents",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ChangeType = table.Column<string>(type: "text", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: true),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: true),
                    FreeOfferId = table.Column<Guid>(type: "uuid", nullable: true),
                    PricingPlanId = table.Column<Guid>(type: "uuid", nullable: true),
                    OccurredAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OldValue = table.Column<string>(type: "text", nullable: true),
                    NewValue = table.Column<string>(type: "text", nullable: true),
                    SourceId = table.Column<Guid>(type: "uuid", nullable: true),
                    Confidence = table.Column<string>(type: "text", nullable: false),
                    ManuallyVerified = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChangeEvents", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChangeEvents_FreeOffers_FreeOfferId",
                        column: x => x.FreeOfferId,
                        principalTable: "FreeOffers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ChangeEvents_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_ChangeEvents_PricingPlans_PricingPlanId",
                        column: x => x.PricingPlanId,
                        principalTable: "PricingPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ChangeEvents_Providers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "Providers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_ChangeEvents_Sources_SourceId",
                        column: x => x.SourceId,
                        principalTable: "Sources",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PricingPlanSource",
                columns: table => new
                {
                    PricingPlansId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourcesId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PricingPlanSource", x => new { x.PricingPlansId, x.SourcesId });
                    table.ForeignKey(
                        name: "FK_PricingPlanSource_PricingPlans_PricingPlansId",
                        column: x => x.PricingPlansId,
                        principalTable: "PricingPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PricingPlanSource_Sources_SourcesId",
                        column: x => x.SourcesId,
                        principalTable: "Sources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PricingSnapshots",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PricingPlanId = table.Column<Guid>(type: "uuid", nullable: false),
                    InputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    OutputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    CachedInputCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    BatchCostPerM = table.Column<decimal>(type: "numeric", nullable: true),
                    SnapshotAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Confidence = table.Column<int>(type: "integer", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PricingSnapshots", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PricingSnapshots_PricingPlans_PricingPlanId",
                        column: x => x.PricingPlanId,
                        principalTable: "PricingPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Watchlists",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    ModelId = table.Column<Guid>(type: "uuid", nullable: true),
                    ProviderId = table.Column<Guid>(type: "uuid", nullable: true),
                    FreeOfferId = table.Column<Guid>(type: "uuid", nullable: true),
                    PricingPlanId = table.Column<Guid>(type: "uuid", nullable: true),
                    WatchKind = table.Column<string>(type: "text", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Watchlists", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Watchlists_FreeOffers_FreeOfferId",
                        column: x => x.FreeOfferId,
                        principalTable: "FreeOffers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Watchlists_Models_ModelId",
                        column: x => x.ModelId,
                        principalTable: "Models",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Watchlists_PricingPlans_PricingPlanId",
                        column: x => x.PricingPlanId,
                        principalTable: "PricingPlans",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Watchlists_Providers_ProviderId",
                        column: x => x.ProviderId,
                        principalTable: "Providers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Watchlists_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Agents_Slug",
                table: "Agents",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_ModelId",
                table: "Alerts",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_ProviderId",
                table: "Alerts",
                column: "ProviderId");

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_UserId",
                table: "Alerts",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_BenchmarkResults_BenchmarkId",
                table: "BenchmarkResults",
                column: "BenchmarkId");

            migrationBuilder.CreateIndex(
                name: "IX_BenchmarkResults_ModelId",
                table: "BenchmarkResults",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_BenchmarkResultSource_SourcesId",
                table: "BenchmarkResultSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_ChangeType",
                table: "ChangeEvents",
                column: "ChangeType");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_FreeOfferId",
                table: "ChangeEvents",
                column: "FreeOfferId");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_ModelId",
                table: "ChangeEvents",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_OccurredAtUtc",
                table: "ChangeEvents",
                column: "OccurredAtUtc");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_PricingPlanId",
                table: "ChangeEvents",
                column: "PricingPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_ProviderId",
                table: "ChangeEvents",
                column: "ProviderId");

            migrationBuilder.CreateIndex(
                name: "IX_ChangeEvents_SourceId",
                table: "ChangeEvents",
                column: "SourceId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_HardwareId",
                table: "CommunityBenchmarks",
                column: "HardwareId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_IsApproved",
                table: "CommunityBenchmarks",
                column: "IsApproved");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_ModelId",
                table: "CommunityBenchmarks",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_QuantizationId",
                table: "CommunityBenchmarks",
                column: "QuantizationId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_RuntimeId",
                table: "CommunityBenchmarks",
                column: "RuntimeId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunityBenchmarks_UserId",
                table: "CommunityBenchmarks",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_ForumCategories_Slug",
                table: "ForumCategories",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ForumPosts_AuthorUserId",
                table: "ForumPosts",
                column: "AuthorUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ForumPosts_ForumThreadId",
                table: "ForumPosts",
                column: "ForumThreadId");

            migrationBuilder.CreateIndex(
                name: "IX_ForumThreads_AuthorUserId",
                table: "ForumThreads",
                column: "AuthorUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ForumThreads_ForumCategoryId",
                table: "ForumThreads",
                column: "ForumCategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_FreeOffers_AccessType_LastVerifiedUtc",
                table: "FreeOffers",
                columns: new[] { "AccessType", "LastVerifiedUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_FreeOffers_Confidence",
                table: "FreeOffers",
                column: "Confidence");

            migrationBuilder.CreateIndex(
                name: "IX_FreeOffers_ProviderModelId",
                table: "FreeOffers",
                column: "ProviderModelId");

            migrationBuilder.CreateIndex(
                name: "IX_FreeOfferSource_SourcesId",
                table: "FreeOfferSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_FreeTierSnapshots_FreeOfferId",
                table: "FreeTierSnapshots",
                column: "FreeOfferId");

            migrationBuilder.CreateIndex(
                name: "IX_Hardware_Slug",
                table: "Hardware",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ModelCapabilities_CapabilityId",
                table: "ModelCapabilities",
                column: "CapabilityId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelCapabilities_ModelId",
                table: "ModelCapabilities",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelNewsArticle_NewsArticlesId",
                table: "ModelNewsArticle",
                column: "NewsArticlesId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelQuantizations_ModelId",
                table: "ModelQuantizations",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelQuantizations_QuantizationId",
                table: "ModelQuantizations",
                column: "QuantizationId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelRuntimes_ModelFormatId",
                table: "ModelRuntimes",
                column: "ModelFormatId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelRuntimes_ModelId",
                table: "ModelRuntimes",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelRuntimes_RuntimeId",
                table: "ModelRuntimes",
                column: "RuntimeId");

            migrationBuilder.CreateIndex(
                name: "IX_Models_ContextWindow",
                table: "Models",
                column: "ContextWindow");

            migrationBuilder.CreateIndex(
                name: "IX_Models_LastVerifiedUtc",
                table: "Models",
                column: "LastVerifiedUtc");

            migrationBuilder.CreateIndex(
                name: "IX_Models_Modalities",
                table: "Models",
                column: "Modalities");

            migrationBuilder.CreateIndex(
                name: "IX_Models_Name",
                table: "Models",
                column: "Name");

            migrationBuilder.CreateIndex(
                name: "IX_Models_Slug",
                table: "Models",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ModelSource_SourcesId",
                table: "ModelSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelTutorial_TutorialsId",
                table: "ModelTutorial",
                column: "TutorialsId");

            migrationBuilder.CreateIndex(
                name: "IX_ModelVersions_ModelId",
                table: "ModelVersions",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_NewsArticles_Category",
                table: "NewsArticles",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_NewsArticles_PublishedDate",
                table: "NewsArticles",
                column: "PublishedDate");

            migrationBuilder.CreateIndex(
                name: "IX_NewsArticles_Slug",
                table: "NewsArticles",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_NewsArticleSource_SourcesId",
                table: "NewsArticleSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_PricingPlans_InputCostPerM",
                table: "PricingPlans",
                column: "InputCostPerM");

            migrationBuilder.CreateIndex(
                name: "IX_PricingPlans_OutputCostPerM",
                table: "PricingPlans",
                column: "OutputCostPerM");

            migrationBuilder.CreateIndex(
                name: "IX_PricingPlans_ProviderModelId",
                table: "PricingPlans",
                column: "ProviderModelId");

            migrationBuilder.CreateIndex(
                name: "IX_PricingPlanSource_SourcesId",
                table: "PricingPlanSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_PricingSnapshots_PricingPlanId",
                table: "PricingSnapshots",
                column: "PricingPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_ProviderModels_ModelId",
                table: "ProviderModels",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_ProviderModels_ProviderId",
                table: "ProviderModels",
                column: "ProviderId");

            migrationBuilder.CreateIndex(
                name: "IX_Providers_LastVerifiedUtc",
                table: "Providers",
                column: "LastVerifiedUtc");

            migrationBuilder.CreateIndex(
                name: "IX_Providers_Name",
                table: "Providers",
                column: "Name");

            migrationBuilder.CreateIndex(
                name: "IX_Providers_Slug",
                table: "Providers",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProviderSource_SourcesId",
                table: "ProviderSource",
                column: "SourcesId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_AgentId",
                table: "Reviews",
                column: "AgentId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_ModelId",
                table: "Reviews",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_ProviderId",
                table: "Reviews",
                column: "ProviderId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_RuntimeId",
                table: "Reviews",
                column: "RuntimeId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_ToolId",
                table: "Reviews",
                column: "ToolId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_UserId",
                table: "Reviews",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Runtimes_Slug",
                table: "Runtimes",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Sources_Type",
                table: "Sources",
                column: "Type");

            migrationBuilder.CreateIndex(
                name: "IX_Sources_Url",
                table: "Sources",
                column: "Url");

            migrationBuilder.CreateIndex(
                name: "IX_Tools_Slug",
                table: "Tools",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Tutorials_Slug",
                table: "Tutorials",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserHardwareProfiles_PrimaryGpuHardwareId",
                table: "UserHardwareProfiles",
                column: "PrimaryGpuHardwareId");

            migrationBuilder.CreateIndex(
                name: "IX_UserHardwareProfiles_UserId",
                table: "UserHardwareProfiles",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Watchlists_FreeOfferId",
                table: "Watchlists",
                column: "FreeOfferId");

            migrationBuilder.CreateIndex(
                name: "IX_Watchlists_ModelId",
                table: "Watchlists",
                column: "ModelId");

            migrationBuilder.CreateIndex(
                name: "IX_Watchlists_PricingPlanId",
                table: "Watchlists",
                column: "PricingPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_Watchlists_ProviderId",
                table: "Watchlists",
                column: "ProviderId");

            migrationBuilder.CreateIndex(
                name: "IX_Watchlists_UserId",
                table: "Watchlists",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Alerts");

            migrationBuilder.DropTable(
                name: "BenchmarkResultSource");

            migrationBuilder.DropTable(
                name: "ChangeEvents");

            migrationBuilder.DropTable(
                name: "CommunityBenchmarks");

            migrationBuilder.DropTable(
                name: "ForumPosts");

            migrationBuilder.DropTable(
                name: "FreeOfferSource");

            migrationBuilder.DropTable(
                name: "FreeTierSnapshots");

            migrationBuilder.DropTable(
                name: "ModelCapabilities");

            migrationBuilder.DropTable(
                name: "ModelNewsArticle");

            migrationBuilder.DropTable(
                name: "ModelQuantizations");

            migrationBuilder.DropTable(
                name: "ModelRuntimes");

            migrationBuilder.DropTable(
                name: "ModelSource");

            migrationBuilder.DropTable(
                name: "ModelTutorial");

            migrationBuilder.DropTable(
                name: "ModelVersions");

            migrationBuilder.DropTable(
                name: "NewsArticleSource");

            migrationBuilder.DropTable(
                name: "PricingPlanSource");

            migrationBuilder.DropTable(
                name: "PricingSnapshots");

            migrationBuilder.DropTable(
                name: "ProviderSource");

            migrationBuilder.DropTable(
                name: "Reviews");

            migrationBuilder.DropTable(
                name: "UserHardwareProfiles");

            migrationBuilder.DropTable(
                name: "Watchlists");

            migrationBuilder.DropTable(
                name: "BenchmarkResults");

            migrationBuilder.DropTable(
                name: "ForumThreads");

            migrationBuilder.DropTable(
                name: "Capabilities");

            migrationBuilder.DropTable(
                name: "Quantizations");

            migrationBuilder.DropTable(
                name: "ModelFormats");

            migrationBuilder.DropTable(
                name: "Tutorials");

            migrationBuilder.DropTable(
                name: "NewsArticles");

            migrationBuilder.DropTable(
                name: "Sources");

            migrationBuilder.DropTable(
                name: "Agents");

            migrationBuilder.DropTable(
                name: "Runtimes");

            migrationBuilder.DropTable(
                name: "Tools");

            migrationBuilder.DropTable(
                name: "Hardware");

            migrationBuilder.DropTable(
                name: "FreeOffers");

            migrationBuilder.DropTable(
                name: "PricingPlans");

            migrationBuilder.DropTable(
                name: "Benchmarks");

            migrationBuilder.DropTable(
                name: "ForumCategories");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "ProviderModels");

            migrationBuilder.DropTable(
                name: "Models");

            migrationBuilder.DropTable(
                name: "Providers");
        }
    }
}
