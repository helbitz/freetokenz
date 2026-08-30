# AI Hub
# A practical operating directory for AI users.
# Product & Design Spec: IDEA.md
# Schedule: SCHEDULE.md
#
# Stack: Angular 22 + .NET 10 + PostgreSQL + MinIO + Redis
# Goal: "Find the best AI you can use right now, especially for free."
#
# The fundamental product loop:
#   Discover → Compare → Decide → Run → Measure → Share → Monitor
#
# V1 promise: Give users one place where they can see what free cloud
# AI models/API offers are currently available, what the limits are,
# which providers offer them, and which options are actually useful.
#
# Build in this order (per SCHEDULE.md):
#   Phase 0 — Foundation (Angular + .NET + Docker + testing + design system)
#   Phase 1 — Core Database (Providers, Models, Free Offers, Pricing, Provenance)
#   Phase 2 — User Experience (Homepage, Directory, Model/Provider pages, Search)
#   Phase 3 — Local AI (Hardware, Runtimes, VRAM Calculator, "Can I Run It?")
#   Phase 4 — Content (News, Tutorials, Wiki)
#   Phase 5 — Community & Accounts (V1.5: reviews, benchmarks, forum)
#   Phase 6 — Automation & Intelligence (V2: ingestion, alerts, recommendation)
#   Phase 7 — Advanced (V2+: public API, browser extension, Discord/Telegram)
#   Phase 8 — Polishing & Trust (V3+)
#
# Key principles (per IDEA.md):
#   1. Clean normalized data model is the foundation
#   2. Reliable source/provenance system
#   3. Free-tier and pricing change history
#   4. Excellent search/filtering
#   5. Model/provider relationship
#   6. Fast, modern UI with trustworthy presentation of uncertainty
#   7. Architecture capable of background data updates
#   8. Trust > Revenue — sponsored/affiliate clearly separated
#   9. Progressive disclosure — simple summary, technical details underneath
#  10. Never present estimated or uncertain data as guaranteed fact
#
# Repository layout:
#   repo/
#   ├── src/
#   │   ├── web/          # Angular 22 app (ng generate application)
#   │   └── server/       # .NET 10 solution (.sln)
#   │       ├── src/
#   │       │   ├── AiHub.Api/      # ASP.NET Core Web API
#   │       │   ├── AiHub.Domain/   # EF Core entities (versioned NuGet package)
#   │       │   └── AiHub.Shared/   # Shared DTOs, constants, result wrappers
#   │       │   └── AiHub.Jobs/     # Hangfire background jobs
#   │       └── AiHub.sln
#   ├── packages/
#   │   └── shared/               # TS shared types + NSwag-generated client
#   ├── docker-compose.yml        # PostgreSQL + MinIO + Redis + web + api
#   ├── .github/                  # CI/CD workflows
#   ├── SCHEDULE.md               # This project schedule
#   └── IDEA.md                   # Product & Design Specification
#
# Core entities (per SCHEDULE.md §37):
#   Model, ModelVersion, Provider, ProviderModel, FreeOffer, PricingPlan,
#   PricingSnapshot, FreeTierSnapshot, Capability, ModelCapability,
#   Hardware, Runtime, ModelFormat, Quantization, Benchmark, BenchmarkResult,
#   CommunityBenchmark, Tutorial, NewsArticle, Tool, Agent, Review,
#   User, UserHardwareProfile, Watchlist, Alert, ForumCategory, ForumThread,
#   ForumPost, ChangeEvent, Source
#
# Contact / Maintainers: See IDEA.md §87 — treat this document as the
# product vision and architectural direction, not a demand that every
# V3 feature exist in the first release.
#
# Start with the smallest version that makes the core promise exceptionally well:
#   "Find the best AI you can use right now, especially for free."
