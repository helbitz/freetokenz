CREATE TABLE IF NOT EXISTS "__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Agents" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Category" text,
        "SupportsLocalModels" boolean NOT NULL,
        "SupportsCloudModels" boolean NOT NULL,
        "SupportsToolCalling" boolean NOT NULL,
        "SupportsBrowserControl" boolean NOT NULL,
        "SupportsShellAccess" boolean NOT NULL,
        "SupportsFileAccess" boolean NOT NULL,
        "SupportsMultiAgent" boolean NOT NULL,
        "SupportsMcp" boolean NOT NULL,
        "SupportsMemory" boolean NOT NULL,
        "SupportsRag" boolean NOT NULL,
        "RequiresHumanApproval" boolean NOT NULL,
        "IsOpenSource" boolean NOT NULL,
        "License" text,
        "HasSafetyNote" boolean NOT NULL,
        "CommunityRating" double precision,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Agents" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Benchmarks" (
        "Id" uuid NOT NULL,
        "Name" text NOT NULL,
        "Description" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Benchmarks" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Capabilities" (
        "Id" uuid NOT NULL,
        "Name" text NOT NULL,
        "Description" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Capabilities" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ForumCategories" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Description" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ForumCategories" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Hardware" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Manufacturer" text,
        "Kind" text,
        "VramGb" double precision,
        "MemoryBandwidthGbps" double precision,
        "Architecture" text,
        "SupportsFp16" boolean NOT NULL,
        "SupportsBf16" boolean NOT NULL,
        "SupportsTensor" boolean NOT NULL,
        "TypicalPowerW" double precision,
        "MultiGpuNotes" text,
        "ApproxPriceUsd" numeric,
        "PriceVerifiedUtc" timestamp with time zone,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Hardware" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelFormats" (
        "Id" uuid NOT NULL,
        "Name" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ModelFormats" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Models" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Developer" text,
        "Family" text,
        "ReleaseDate" date,
        "Architecture" integer NOT NULL,
        "ParameterCountB" double precision,
        "ActiveParametersB" double precision,
        "ContextWindow" bigint,
        "Modalities" integer NOT NULL,
        "License" text,
        "Confidence" text NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Models" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "NewsArticles" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Title" text NOT NULL,
        "Summary" text,
        "ContentMarkdown" text,
        "Category" text,
        "WhyUsersCare" text,
        "WhoIsAffected" text,
        "TechnicalDetails" text,
        "PublishedDate" date,
        "MetaDescription" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_NewsArticles" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Providers" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Website" text,
        "ApiBaseUrl" text,
        "LogoStorageKey" text,
        "FreeTierSummary" text,
        "ApiCompatible" boolean NOT NULL,
        "OpenAiCompatible" boolean NOT NULL,
        "ReliabilityScore" integer,
        "LastVerifiedUtc" timestamp with time zone,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Providers" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Quantizations" (
        "Id" uuid NOT NULL,
        "Name" text NOT NULL,
        "Format" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Quantizations" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Runtimes" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Description" text,
        "SupportsWindows" boolean NOT NULL,
        "SupportsLinux" boolean NOT NULL,
        "SupportsMacos" boolean NOT NULL,
        "SupportsNvidia" boolean NOT NULL,
        "SupportsAmd" boolean NOT NULL,
        "SupportsIntel" boolean NOT NULL,
        "SupportsAppleSilicon" boolean NOT NULL,
        "MultiGpu" boolean NOT NULL,
        "ToolCalling" boolean NOT NULL,
        "InstallationDifficulty" integer NOT NULL,
        "GitHubUrl" text,
        "DocsUrl" text,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Runtimes" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Sources" (
        "Id" uuid NOT NULL,
        "Url" text NOT NULL,
        "Type" text NOT NULL,
        "DiscoveredAtUtc" timestamp with time zone NOT NULL,
        "VerifiedAtUtc" timestamp with time zone,
        "VerificationMethod" text,
        "ReviewerUserId" uuid,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Sources" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Tools" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Name" text NOT NULL,
        "Category" text,
        "IsFreeOrOpenSource" boolean NOT NULL,
        "IsLocal" boolean NOT NULL,
        "IsCloud" boolean NOT NULL,
        "SupportedModels" text,
        "OperatingSystem" text,
        "License" text,
        "PricingText" text,
        "MainCapabilities" text,
        "CommunityRating" double precision,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Tools" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Tutorials" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Title" text NOT NULL,
        "Summary" text,
        "ContentMarkdown" text,
        "Difficulty" text,
        "EstimatedTime" text,
        "RequiredHardware" text,
        "OperatingSystem" text,
        "SoftwareVersions" text,
        "ModelsTested" text,
        "LastTested" date,
        "MetaDescription" text,
        "Version" integer NOT NULL,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Tutorials" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Users" (
        "Id" uuid NOT NULL,
        "Email" text NOT NULL,
        "DisplayName" text,
        "PasswordHash" text,
        "ReputationLevel" text,
        "ReputationScore" integer NOT NULL,
        "IsAdmin" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Users" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "BenchmarkResults" (
        "Id" uuid NOT NULL,
        "BenchmarkId" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "Score" double precision,
        "Unit" text,
        "Confidence" text NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_BenchmarkResults" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_BenchmarkResults_Benchmarks_BenchmarkId" FOREIGN KEY ("BenchmarkId") REFERENCES "Benchmarks" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_BenchmarkResults_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelCapabilities" (
        "Id" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "CapabilityId" uuid NOT NULL,
        "Score" double precision,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ModelCapabilities" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ModelCapabilities_Capabilities_CapabilityId" FOREIGN KEY ("CapabilityId") REFERENCES "Capabilities" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelCapabilities_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelVersions" (
        "Id" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "VersionTag" text NOT NULL,
        "ReleaseDate" date,
        "ParameterCountB" double precision,
        "ActiveParametersB" double precision,
        "ContextWindow" bigint,
        "Confidence" text NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ModelVersions" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ModelVersions_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelNewsArticle" (
        "ModelsId" uuid NOT NULL,
        "NewsArticlesId" uuid NOT NULL,
        CONSTRAINT "PK_ModelNewsArticle" PRIMARY KEY ("ModelsId", "NewsArticlesId"),
        CONSTRAINT "FK_ModelNewsArticle_Models_ModelsId" FOREIGN KEY ("ModelsId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelNewsArticle_NewsArticles_NewsArticlesId" FOREIGN KEY ("NewsArticlesId") REFERENCES "NewsArticles" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ProviderModels" (
        "Id" uuid NOT NULL,
        "ProviderId" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "IsAvailable" boolean NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "Confidence" text NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ProviderModels" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ProviderModels_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ProviderModels_Providers_ProviderId" FOREIGN KEY ("ProviderId") REFERENCES "Providers" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelQuantizations" (
        "Id" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "QuantizationId" uuid NOT NULL,
        "BitsPerWeight" integer,
        "EstimatedWeightMemoryGb" double precision,
        "EstimatedVramGb" double precision,
        "EstimatedRamGb" double precision,
        "Confidence" integer NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ModelQuantizations" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ModelQuantizations_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelQuantizations_Quantizations_QuantizationId" FOREIGN KEY ("QuantizationId") REFERENCES "Quantizations" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelRuntimes" (
        "Id" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "RuntimeId" uuid NOT NULL,
        "ModelFormatId" uuid,
        "IsSupported" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ModelRuntimes" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ModelRuntimes_ModelFormats_ModelFormatId" FOREIGN KEY ("ModelFormatId") REFERENCES "ModelFormats" ("Id"),
        CONSTRAINT "FK_ModelRuntimes_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelRuntimes_Runtimes_RuntimeId" FOREIGN KEY ("RuntimeId") REFERENCES "Runtimes" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelSource" (
        "ModelsId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_ModelSource" PRIMARY KEY ("ModelsId", "SourcesId"),
        CONSTRAINT "FK_ModelSource_Models_ModelsId" FOREIGN KEY ("ModelsId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "NewsArticleSource" (
        "NewsArticlesId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_NewsArticleSource" PRIMARY KEY ("NewsArticlesId", "SourcesId"),
        CONSTRAINT "FK_NewsArticleSource_NewsArticles_NewsArticlesId" FOREIGN KEY ("NewsArticlesId") REFERENCES "NewsArticles" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_NewsArticleSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ProviderSource" (
        "ProvidersId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_ProviderSource" PRIMARY KEY ("ProvidersId", "SourcesId"),
        CONSTRAINT "FK_ProviderSource_Providers_ProvidersId" FOREIGN KEY ("ProvidersId") REFERENCES "Providers" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ProviderSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ModelTutorial" (
        "ModelsId" uuid NOT NULL,
        "TutorialsId" uuid NOT NULL,
        CONSTRAINT "PK_ModelTutorial" PRIMARY KEY ("ModelsId", "TutorialsId"),
        CONSTRAINT "FK_ModelTutorial_Models_ModelsId" FOREIGN KEY ("ModelsId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ModelTutorial_Tutorials_TutorialsId" FOREIGN KEY ("TutorialsId") REFERENCES "Tutorials" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Alerts" (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "Condition" text NOT NULL,
        "ModelId" uuid,
        "ProviderId" uuid,
        "EmailEnabled" boolean NOT NULL,
        "BrowserEnabled" boolean NOT NULL,
        "DiscordEnabled" boolean NOT NULL,
        "TelegramEnabled" boolean NOT NULL,
        "IsActive" boolean NOT NULL,
        "LastTriggeredUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Alerts" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_Alerts_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id"),
        CONSTRAINT "FK_Alerts_Providers_ProviderId" FOREIGN KEY ("ProviderId") REFERENCES "Providers" ("Id"),
        CONSTRAINT "FK_Alerts_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "CommunityBenchmarks" (
        "Id" uuid NOT NULL,
        "ModelId" uuid NOT NULL,
        "HardwareId" uuid,
        "QuantizationId" uuid,
        "RuntimeId" uuid,
        "HardwareText" text,
        "QuantizationText" text,
        "RuntimeText" text,
        "ModelVersionText" text,
        "ContextLength" bigint,
        "BatchSize" integer,
        "PromptEvaluation" text,
        "TokensPerSecond" double precision,
        "PromptProcessingSpeed" double precision,
        "TimeToFirstTokenMs" double precision,
        "TrustScore" integer,
        "IsApproved" boolean NOT NULL,
        "SubmittedAtUtc" timestamp with time zone NOT NULL,
        "UserId" uuid,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_CommunityBenchmarks" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_CommunityBenchmarks_Hardware_HardwareId" FOREIGN KEY ("HardwareId") REFERENCES "Hardware" ("Id"),
        CONSTRAINT "FK_CommunityBenchmarks_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_CommunityBenchmarks_Quantizations_QuantizationId" FOREIGN KEY ("QuantizationId") REFERENCES "Quantizations" ("Id"),
        CONSTRAINT "FK_CommunityBenchmarks_Runtimes_RuntimeId" FOREIGN KEY ("RuntimeId") REFERENCES "Runtimes" ("Id"),
        CONSTRAINT "FK_CommunityBenchmarks_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ForumThreads" (
        "Id" uuid NOT NULL,
        "ForumCategoryId" uuid NOT NULL,
        "AuthorUserId" uuid,
        "Title" text NOT NULL,
        "Body" text,
        "Upvotes" integer NOT NULL,
        "IsResolved" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ForumThreads" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ForumThreads_ForumCategories_ForumCategoryId" FOREIGN KEY ("ForumCategoryId") REFERENCES "ForumCategories" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ForumThreads_Users_AuthorUserId" FOREIGN KEY ("AuthorUserId") REFERENCES "Users" ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Reviews" (
        "Id" uuid NOT NULL,
        "UserId" uuid,
        "ModelId" uuid,
        "ProviderId" uuid,
        "ToolId" uuid,
        "AgentId" uuid,
        "RuntimeId" uuid,
        "ModelQuality" double precision,
        "Coding" double precision,
        "Reasoning" double precision,
        "Speed" double precision,
        "Reliability" double precision,
        "WouldRecommend" boolean NOT NULL,
        "HardwareText" text,
        "ProviderText" text,
        "RuntimeText" text,
        "DateTested" date,
        "Body" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Reviews" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_Reviews_Agents_AgentId" FOREIGN KEY ("AgentId") REFERENCES "Agents" ("Id"),
        CONSTRAINT "FK_Reviews_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id"),
        CONSTRAINT "FK_Reviews_Providers_ProviderId" FOREIGN KEY ("ProviderId") REFERENCES "Providers" ("Id"),
        CONSTRAINT "FK_Reviews_Runtimes_RuntimeId" FOREIGN KEY ("RuntimeId") REFERENCES "Runtimes" ("Id"),
        CONSTRAINT "FK_Reviews_Tools_ToolId" FOREIGN KEY ("ToolId") REFERENCES "Tools" ("Id"),
        CONSTRAINT "FK_Reviews_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "UserHardwareProfiles" (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "Name" text NOT NULL,
        "PrimaryGpuHardwareId" uuid,
        "GpuText" text,
        "VramGb" double precision,
        "RamGb" double precision,
        "CpuText" text,
        "OperatingSystem" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_UserHardwareProfiles" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_UserHardwareProfiles_Hardware_PrimaryGpuHardwareId" FOREIGN KEY ("PrimaryGpuHardwareId") REFERENCES "Hardware" ("Id"),
        CONSTRAINT "FK_UserHardwareProfiles_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "BenchmarkResultSource" (
        "BenchmarkResultsId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_BenchmarkResultSource" PRIMARY KEY ("BenchmarkResultsId", "SourcesId"),
        CONSTRAINT "FK_BenchmarkResultSource_BenchmarkResults_BenchmarkResultsId" FOREIGN KEY ("BenchmarkResultsId") REFERENCES "BenchmarkResults" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_BenchmarkResultSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "FreeOffers" (
        "Id" uuid NOT NULL,
        "ProviderModelId" uuid NOT NULL,
        "AccessType" text NOT NULL,
        "SignupRequirement" text NOT NULL,
        "Channels" integer NOT NULL,
        "Capabilities" integer NOT NULL,
        "RequestsPerMinute" integer,
        "RequestsPerDay" integer,
        "RequestsPerMonth" integer,
        "InputTokensPerMonth" bigint,
        "OutputTokensPerMonth" bigint,
        "CreditsPerMonth" bigint,
        "ContextWindow" bigint,
        "RequiresPaymentMethod" boolean NOT NULL,
        "RateLimited" boolean NOT NULL,
        "Restrictions" text,
        "Confidence" text NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_FreeOffers" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_FreeOffers_ProviderModels_ProviderModelId" FOREIGN KEY ("ProviderModelId") REFERENCES "ProviderModels" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "PricingPlans" (
        "Id" uuid NOT NULL,
        "ProviderModelId" uuid NOT NULL,
        "Name" text NOT NULL,
        "InputCostPerM" numeric,
        "OutputCostPerM" numeric,
        "CachedInputCostPerM" numeric,
        "BatchCostPerM" numeric,
        "HasFreeTier" boolean NOT NULL,
        "Confidence" text NOT NULL,
        "LastVerifiedUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_PricingPlans" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_PricingPlans_ProviderModels_ProviderModelId" FOREIGN KEY ("ProviderModelId") REFERENCES "ProviderModels" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ForumPosts" (
        "Id" uuid NOT NULL,
        "ForumThreadId" uuid NOT NULL,
        "AuthorUserId" uuid,
        "Body" text,
        "Upvotes" integer NOT NULL,
        "IsAcceptedAnswer" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ForumPosts" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ForumPosts_ForumThreads_ForumThreadId" FOREIGN KEY ("ForumThreadId") REFERENCES "ForumThreads" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ForumPosts_Users_AuthorUserId" FOREIGN KEY ("AuthorUserId") REFERENCES "Users" ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "FreeOfferSource" (
        "FreeOffersId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_FreeOfferSource" PRIMARY KEY ("FreeOffersId", "SourcesId"),
        CONSTRAINT "FK_FreeOfferSource_FreeOffers_FreeOffersId" FOREIGN KEY ("FreeOffersId") REFERENCES "FreeOffers" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_FreeOfferSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "FreeTierSnapshots" (
        "Id" uuid NOT NULL,
        "FreeOfferId" uuid NOT NULL,
        "RequestsPerMinute" integer,
        "RequestsPerDay" integer,
        "RequestsPerMonth" integer,
        "InputTokensPerMonth" bigint,
        "OutputTokensPerMonth" bigint,
        "CreditsPerMonth" bigint,
        "AccessType" integer NOT NULL,
        "SnapshotAtUtc" timestamp with time zone NOT NULL,
        "Confidence" integer NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_FreeTierSnapshots" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_FreeTierSnapshots_FreeOffers_FreeOfferId" FOREIGN KEY ("FreeOfferId") REFERENCES "FreeOffers" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "ChangeEvents" (
        "Id" uuid NOT NULL,
        "ChangeType" text NOT NULL,
        "ModelId" uuid,
        "ProviderId" uuid,
        "FreeOfferId" uuid,
        "PricingPlanId" uuid,
        "OccurredAtUtc" timestamp with time zone NOT NULL,
        "OldValue" text,
        "NewValue" text,
        "SourceId" uuid,
        "Confidence" text NOT NULL,
        "ManuallyVerified" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_ChangeEvents" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_ChangeEvents_FreeOffers_FreeOfferId" FOREIGN KEY ("FreeOfferId") REFERENCES "FreeOffers" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ChangeEvents_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id") ON DELETE SET NULL,
        CONSTRAINT "FK_ChangeEvents_PricingPlans_PricingPlanId" FOREIGN KEY ("PricingPlanId") REFERENCES "PricingPlans" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_ChangeEvents_Providers_ProviderId" FOREIGN KEY ("ProviderId") REFERENCES "Providers" ("Id") ON DELETE SET NULL,
        CONSTRAINT "FK_ChangeEvents_Sources_SourceId" FOREIGN KEY ("SourceId") REFERENCES "Sources" ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "PricingPlanSource" (
        "PricingPlansId" uuid NOT NULL,
        "SourcesId" uuid NOT NULL,
        CONSTRAINT "PK_PricingPlanSource" PRIMARY KEY ("PricingPlansId", "SourcesId"),
        CONSTRAINT "FK_PricingPlanSource_PricingPlans_PricingPlansId" FOREIGN KEY ("PricingPlansId") REFERENCES "PricingPlans" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_PricingPlanSource_Sources_SourcesId" FOREIGN KEY ("SourcesId") REFERENCES "Sources" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "PricingSnapshots" (
        "Id" uuid NOT NULL,
        "PricingPlanId" uuid NOT NULL,
        "InputCostPerM" numeric,
        "OutputCostPerM" numeric,
        "CachedInputCostPerM" numeric,
        "BatchCostPerM" numeric,
        "SnapshotAtUtc" timestamp with time zone NOT NULL,
        "Confidence" integer NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_PricingSnapshots" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_PricingSnapshots_PricingPlans_PricingPlanId" FOREIGN KEY ("PricingPlanId") REFERENCES "PricingPlans" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE TABLE "Watchlists" (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "ModelId" uuid,
        "ProviderId" uuid,
        "FreeOfferId" uuid,
        "PricingPlanId" uuid,
        "WatchKind" text,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Watchlists" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_Watchlists_FreeOffers_FreeOfferId" FOREIGN KEY ("FreeOfferId") REFERENCES "FreeOffers" ("Id"),
        CONSTRAINT "FK_Watchlists_Models_ModelId" FOREIGN KEY ("ModelId") REFERENCES "Models" ("Id"),
        CONSTRAINT "FK_Watchlists_PricingPlans_PricingPlanId" FOREIGN KEY ("PricingPlanId") REFERENCES "PricingPlans" ("Id"),
        CONSTRAINT "FK_Watchlists_Providers_ProviderId" FOREIGN KEY ("ProviderId") REFERENCES "Providers" ("Id"),
        CONSTRAINT "FK_Watchlists_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Agents_Slug" ON "Agents" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Alerts_ModelId" ON "Alerts" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Alerts_ProviderId" ON "Alerts" ("ProviderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Alerts_UserId" ON "Alerts" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_BenchmarkResults_BenchmarkId" ON "BenchmarkResults" ("BenchmarkId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_BenchmarkResults_ModelId" ON "BenchmarkResults" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_BenchmarkResultSource_SourcesId" ON "BenchmarkResultSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_ChangeType" ON "ChangeEvents" ("ChangeType");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_FreeOfferId" ON "ChangeEvents" ("FreeOfferId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_ModelId" ON "ChangeEvents" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_OccurredAtUtc" ON "ChangeEvents" ("OccurredAtUtc");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_PricingPlanId" ON "ChangeEvents" ("PricingPlanId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_ProviderId" ON "ChangeEvents" ("ProviderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ChangeEvents_SourceId" ON "ChangeEvents" ("SourceId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_HardwareId" ON "CommunityBenchmarks" ("HardwareId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_IsApproved" ON "CommunityBenchmarks" ("IsApproved");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_ModelId" ON "CommunityBenchmarks" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_QuantizationId" ON "CommunityBenchmarks" ("QuantizationId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_RuntimeId" ON "CommunityBenchmarks" ("RuntimeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_CommunityBenchmarks_UserId" ON "CommunityBenchmarks" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_ForumCategories_Slug" ON "ForumCategories" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ForumPosts_AuthorUserId" ON "ForumPosts" ("AuthorUserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ForumPosts_ForumThreadId" ON "ForumPosts" ("ForumThreadId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ForumThreads_AuthorUserId" ON "ForumThreads" ("AuthorUserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ForumThreads_ForumCategoryId" ON "ForumThreads" ("ForumCategoryId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_FreeOffers_AccessType_LastVerifiedUtc" ON "FreeOffers" ("AccessType", "LastVerifiedUtc");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_FreeOffers_Confidence" ON "FreeOffers" ("Confidence");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_FreeOffers_ProviderModelId" ON "FreeOffers" ("ProviderModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_FreeOfferSource_SourcesId" ON "FreeOfferSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_FreeTierSnapshots_FreeOfferId" ON "FreeTierSnapshots" ("FreeOfferId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Hardware_Slug" ON "Hardware" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelCapabilities_CapabilityId" ON "ModelCapabilities" ("CapabilityId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelCapabilities_ModelId" ON "ModelCapabilities" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelNewsArticle_NewsArticlesId" ON "ModelNewsArticle" ("NewsArticlesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelQuantizations_ModelId" ON "ModelQuantizations" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelQuantizations_QuantizationId" ON "ModelQuantizations" ("QuantizationId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelRuntimes_ModelFormatId" ON "ModelRuntimes" ("ModelFormatId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelRuntimes_ModelId" ON "ModelRuntimes" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelRuntimes_RuntimeId" ON "ModelRuntimes" ("RuntimeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Models_ContextWindow" ON "Models" ("ContextWindow");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Models_LastVerifiedUtc" ON "Models" ("LastVerifiedUtc");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Models_Modalities" ON "Models" ("Modalities");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Models_Name" ON "Models" ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Models_Slug" ON "Models" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelSource_SourcesId" ON "ModelSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelTutorial_TutorialsId" ON "ModelTutorial" ("TutorialsId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ModelVersions_ModelId" ON "ModelVersions" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_NewsArticles_Category" ON "NewsArticles" ("Category");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_NewsArticles_PublishedDate" ON "NewsArticles" ("PublishedDate");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_NewsArticles_Slug" ON "NewsArticles" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_NewsArticleSource_SourcesId" ON "NewsArticleSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_PricingPlans_InputCostPerM" ON "PricingPlans" ("InputCostPerM");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_PricingPlans_OutputCostPerM" ON "PricingPlans" ("OutputCostPerM");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_PricingPlans_ProviderModelId" ON "PricingPlans" ("ProviderModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_PricingPlanSource_SourcesId" ON "PricingPlanSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_PricingSnapshots_PricingPlanId" ON "PricingSnapshots" ("PricingPlanId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ProviderModels_ModelId" ON "ProviderModels" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ProviderModels_ProviderId" ON "ProviderModels" ("ProviderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Providers_LastVerifiedUtc" ON "Providers" ("LastVerifiedUtc");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Providers_Name" ON "Providers" ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Providers_Slug" ON "Providers" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_ProviderSource_SourcesId" ON "ProviderSource" ("SourcesId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_AgentId" ON "Reviews" ("AgentId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_ModelId" ON "Reviews" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_ProviderId" ON "Reviews" ("ProviderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_RuntimeId" ON "Reviews" ("RuntimeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_ToolId" ON "Reviews" ("ToolId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Reviews_UserId" ON "Reviews" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Runtimes_Slug" ON "Runtimes" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Sources_Type" ON "Sources" ("Type");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Sources_Url" ON "Sources" ("Url");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Tools_Slug" ON "Tools" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Tutorials_Slug" ON "Tutorials" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_UserHardwareProfiles_PrimaryGpuHardwareId" ON "UserHardwareProfiles" ("PrimaryGpuHardwareId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_UserHardwareProfiles_UserId" ON "UserHardwareProfiles" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Watchlists_FreeOfferId" ON "Watchlists" ("FreeOfferId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Watchlists_ModelId" ON "Watchlists" ("ModelId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Watchlists_PricingPlanId" ON "Watchlists" ("PricingPlanId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Watchlists_ProviderId" ON "Watchlists" ("ProviderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    CREATE INDEX "IX_Watchlists_UserId" ON "Watchlists" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20260830201923_InitialCreate') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20260830201923_InitialCreate', '10.0.4');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    ALTER TABLE "Providers" ADD "AffiliateUrl" text;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    ALTER TABLE "Providers" ADD "IsSponsored" boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    ALTER TABLE "NewsArticles" ADD "Confidence" integer NOT NULL DEFAULT 0;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    ALTER TABLE "FreeOffers" ADD "AffiliateUrl" text;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    ALTER TABLE "FreeOffers" ADD "IsSponsored" boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE TABLE "CandidateChanges" (
        "Id" uuid NOT NULL,
        "Source" text NOT NULL,
        "SourceUrl" text,
        "TargetType" text NOT NULL,
        "TargetId" uuid,
        "ProposedChange" text NOT NULL,
        "ProposedOldValue" text,
        "ProposedNewValue" text,
        "Confidence" integer,
        "Status" text NOT NULL,
        "DetectedAtUtc" timestamp with time zone NOT NULL,
        "ApprovedById" uuid,
        "ApprovedAtUtc" timestamp with time zone,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_CandidateChanges" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE TABLE "Notifications" (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "AlertId" uuid,
        "EventType" text NOT NULL,
        "Message" text NOT NULL,
        "IsRead" boolean NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Notifications" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_Notifications_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE TABLE "Reports" (
        "Id" uuid NOT NULL,
        "EntityType" text NOT NULL,
        "EntityId" uuid,
        "Reason" text NOT NULL,
        "Details" text,
        "Status" text NOT NULL,
        "ResolutionNote" text,
        "ReporterUserId" uuid,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Reports" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE TABLE "WikiEntries" (
        "Id" uuid NOT NULL,
        "Slug" text NOT NULL,
        "Term" text NOT NULL,
        "Definition" text,
        "Category" text,
        "SeeAlso" text[] NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "UpdatedAtUtc" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_WikiEntries" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE INDEX "IX_CandidateChanges_DetectedAtUtc" ON "CandidateChanges" ("DetectedAtUtc");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE INDEX "IX_CandidateChanges_Status" ON "CandidateChanges" ("Status");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE INDEX "IX_Notifications_UserId" ON "Notifications" ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE INDEX "IX_WikiEntries_Category" ON "WikiEntries" ("Category");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE UNIQUE INDEX "IX_WikiEntries_Slug" ON "WikiEntries" ("Slug");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    CREATE INDEX "IX_WikiEntries_Term" ON "WikiEntries" ("Term");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024151715_AddWikiNotificationReportTables') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261024151715_AddWikiNotificationReportTables', '10.0.4');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024154525_UniqueUserEmail') THEN
    CREATE UNIQUE INDEX "IX_Users_Email" ON "Users" ("Email");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261024154525_UniqueUserEmail') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261024154525_UniqueUserEmail', '10.0.4');
    END IF;
END $EF$;
COMMIT;

