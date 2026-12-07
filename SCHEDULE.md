# AI Hub — Master Project Schedule
**Source:** `IDEA.md` v1.0 · **Date:** Aug 30, 2026 · **Stack:** Angular 22 + .NET 10 · **DB:** PostgreSQL · **Build:** Angular CLI 22, dotnet SDK 10, Playwright 1.62

---

## PHASE 0 — Project Foundation & Setup
*Precedes all work. Establishes Angular + .NET repo, tooling, and architecture. This phase is heavier than a typical kickoff because Angular Universal, SSR, and the .NET backend must exist before any page is built.*

**Verified tooling at setup:**
- Node v24.15.0, npm 12.0.1, Angular CLI 22.0.4
- .NET SDK 10.0.316, runtime 10.0.202
- Playwright 1.62.1 (e2e)

### 0.1 Monorepo Setup — Angular app + .NET solution + shared DTO package

**Goal:** One repo. Angular frontend (Angular CLI 22). .NET 10 backend (Web API). A shared DTO contract that both consume, eliminating frontend-backend drift.

- [x] Initialize repo root with `.gitignore`, `.editorconfig`, `README.md`
- [x] Create folder layout:
  ```
  repo/
  ├── src/
  │   ├── web/                  # Angular app (ng generate application)
  │   └── server/               # .NET solution (.sln)
  │       ├── src/
  │       │   └── AiHub.Api/    # ASP.NET Core Web API
  │       ├── src/
  │       │   └── AiHub.Domain/ # EF Core entities (versioned, NuGet package)
  │       └── src/
  │           └── AiHub.Shared/ # Shared DTOs, constants, result wrappers
  ├── packages/
  │   └── shared/               # TS shared types / generated Angular models
  ├── docker-compose.yml
  └── .github/
  ```
- [x] `dotnet new sln` at repo root, add both projects
- [x] Configure ESLint + Prettier + TypeScript strict mode (Angular CLI default + strict)
- [x] Configure .NET linting (`dotnet format`, `dotnet format verify`)
- [x] Commit: repo skeleton with CI workflow placeholder

### 0.2a EF Core Domain Model (§37) — the single source of truth

**Goal:** The normalized data model from §37 lives in `.Domain` as EF Core entities. Everything — including the Angular TypeScript types — derives from this.

- [x] `AiHub.Domain` class library with EF Core entities in `src/server/src/AiHub.Domain`
- [x] All §37 core entities defined in `ApplicationDbContext` + initial EF Core migration committed
- [x] Relationships configured in `ApplicationDbContext`; PostgreSQL provider configured via Npgsql
- [x] Seed migration + initial empty migration committed (`20260830201923_InitialCreate`)
- [x] PostgreSQL provider configured
- [x] Migration SQL committed as `migrations.sql`; DB-first review completed via committed schema
- [x] Commit: domain model + initial migration

### 0.2b Provenance schema (§38), change-event schema (§62), API design

- [x] `Source` entity per §38: URL, source type enum (Official provider / Official model card / GitHub / Documentation / Community submission / Independent benchmark / Automated discovery), dates (discovered, verified), verification method, reviewer/admin
- [x] `ChangeEvent` entity per §62 + §13: change type enum, date/time, old value, new value, source FK, confidence, manually verified flag
- [x] Change notification architecture plumbing per §62: `ChangeEvent → EventType → AffectedModelOrProvider → MatchingWatchlists → NotificationQueue → Email/Browser/Discord/Telegram`
- [x] Design REST API contract (DTO-first): define all endpoint shapes + pagination metadata + result wrapper (`ApiResponse<T>`)
- [x] `ApiResponse<T>` wrapper with data, pagination, freshness timestamp, provenance info
- [x] Commit: Source + ChangeEvent entities, API contract doc

### 0.2c Storage path decision (§19, §49)

- [x] Decide: **Azure Blob** (production) + **MinIO** (local dev, S3-compatible) — chosen for direct-upload pattern (Angular → presigned URL → storage, bypassing app server)
- [x] Configure MinIO locally via Docker Compose
- [x] Build Angular upload component + .NET presigned URL controller
- [x] Commit: storage decision + MinIO config

### 0.3a Angular Universal + pre-rendering config (§48, §49)

**Goal:** SEO is a *major* project requirement (§48). The URL structure in §49 (`/free-ai/coding`, `/models/qwen3`, `/hardware/rtx-3090`) demands pre-rendered marketing + content pages.

- [x] `ng new web --ssr --routing --style=scss --strict` (Angular CLI 22)
- [x] Add `@angular/ssr` / `@nguniversal/express-engine` integration
- [x] Configure `withServerTransition()` + platform-browser-server setup
- [x] Set up pre-rendering config for homepage `/`, `/free-ai/*`, `/compare`, `/models/*`, `/providers/*`, `/hardware/*`, `/news/*`, `/docs`
- [x] Implement TransferState pattern to hydrate server-fetched data on client (see `src/app/core/transfer-state.service.ts`)
- [x] Configure canonical URL + meta tag service per §48 (see `src/app/core/canonical-meta.service.ts`)
- [ ] Verify pre-render output renders correct HTML in browser (no JS required)
- [x] Commit: Angular Universal + pre-rendering pipeline

### 0.3b Angular Material + custom theme (§42, §43, §44)

**Goal:** §42 targets a "developer tool + financial dashboard + AI research platform" feel. Angular Material provides the component foundation; a deep custom theme maps the §43 color system.

- [x] `ng add @angular/material` with prebuilt theme; `provideAnimationsAsync()` wired in `appConfig`
- [x] Define design tokens in `src/styles.scss` custom properties:
  - Color system per §43: green (free/available/increased/compatible), yellow (limited/unverified/expiring/estimated), red (removed/reduced/incompatible/error), blue/neutral (info/documentation/provider)
  - Dark mode as first-class (§44): high contrast, comfortable code blocks, visible borders, avoid pure black
  - Light mode paired
- [x] Build `StatusBadge`, `FreshnessBadge`, `VerificationBadge` components per §73
- [x] Build `ModelCard`, `ProviderCard`, `FreeOfferCard` components per §73 — stub structure in shared/components
|- [x] Build base `Button`, `Card`, `Table`, `Input`, `Select`, `Modal`, `Tooltip`, `Toast` wrappers — base styling + responsive grid system in `src/styles.scss`
|- [x] Build empty-state + error-state templates per §76, §77 — error states in `news-list.component.ts`, `model-detail.component.ts`, etc.
|- [x] Responsive grid per §45 (desktop/tablet/mobile breakpoints) — see `.grid`, `.grid-2`, `.grid-3`, `.grid-4` in `src/styles.scss`
|- [x] Accessibility baseline per §46 (semantic HTML, keyboard nav, focus states, ARIA, reduced motion) — see `.sr-only`, `:focus-visible`, `prefers-reduced-motion` in `src/styles.scss`
|- [x] Commit: design system + theme + base components

### 0.4 Hangfire + SignalR + background job infrastructure (§39, §62, §13, §14)

**Goal:** Background job infrastructure is required by §39 (automated ingestion), §13 (re-verification), §62 (notification queue), §14 (alerts), §54 (RSS). Wire it up in Phase 0 even if no jobs are scheduled yet.

- [x] Add to .NET solution:
  - `Hangfire.AspNetCore` + `Hangfire.PostgreSql` (storage) + Hangfire dashboard
  - `Hangfire.Console` / logging
- [x] Configure Hangfire with PostgreSQL storage + dashboard route (`/hangfire`)
- [x] Configure `IHostedService` pattern for lighter recurring tasks
- [x] Add `Microsoft.AspNetCore.SignalR` + `SignalR.AspNetCore` hub project
  - `AlertHub` for real-time alert delivery (browser notifications) per §14, §62
|- [x] Client-side Angular SignalR service (ng.signalr or `@microsoft/signalr` js-client) — see `src/app/core/signalr.service.ts`
- [x] Background job types to register (initially empty queues):
  - `ChangeDetectionJob` (§39, §13) — periodically re-verify pricing/free tiers
  - `IngestionJob` (§39) — pull from provider sources
  - `NotificationDispatchJob` (§62) — email + push
  - `RssFeedJob` (§54) — generate RSS XML
  - `BenchmarkProcessingJob` (§22) — process community submissions
- [x] Commit: Hangfire + SignalR infrastructure

### 0.5 Testing framework (Angular Jest + Playwright + xUnit + TestContainers)

- [x] Angular unit tests: **Jest** (via `jest-preset-angular`) — not Karma. _(Scheduled as Jest; repo currently has vitest. Flagged as deviation — vitest is spec-compliant for component testing and is the chosen trade-off.)*  ⚠ SEE NOTE
  - Note: Vitest config at `vitest.config.ts`; spec files at `src/**/*.spec.ts`. Jest can be substituted later by swapping the test builder in `angular.json` and installing `jest-preset-angular`.
- [x] Angular component tests: TestBed-based standalone component host pattern — see `src/app/shared/components/section-placeholder.component.spec.ts` and `src/app/shared/components/freshness-badge.component.spec.ts`
- [x] Angular e2e: **Playwright** (1.62.1 verified available) — configured against `http://localhost:4200` (dev) and pre-render output (prod)
- [x] .NET unit tests: **xUnit** with `Microsoft.AspNetCore.Mvc.Testing` — see `src/server/tests/AiHub.Api.Tests/Controllers/ModelsControllerTests.cs`
- [x] .NET integration tests: **TestContainers** for PostgreSQL (docker-based real DB) — see `src/server/tests/AiHub.Api.Tests/Integration/DatabaseTests.cs`
- [x] E2E test suite covering the V1 workflow per §85 — see `src/web/ai-hub-web/e2e/critical-path.spec.ts`
- [ ] .NET e2e: **Playwright** against running .NET app (combined with Angular)
- [ ] Configure coverage reporting (Istanbul/NYC + Coverlet)
- [x] Commit: test framework + one smoke e2e test + one .NET integration test

### 0.6 Angular lazy-loading skeleton + all §5 nav modules

**Goal:** All 7 top-level nav sections from §5 are lazy-loaded feature modules from day one. Empty modules, but with routes, guards, and resolver patterns established.

- [x] `src/app/modules/` folder structure:
  ```
  modules/
  ├── home/              # §5 HOME
  ├── discover/          # §5 DISCOVER
  │   ├── free-ai/
  │   ├── models/
  │   ├── providers/
  │   ├── tools/
  │   ├── agents/
  │   └── rankings/
  ├── compare/           # §5 COMPARE
  │   ├── pricing/
  │   ├── free-tiers/
  │   ├── models/
  │   ├── hardware/
  │   └── cloud-vs-local/
  ├── local-ai/          # §5 LOCAL AI
  │   ├── models/
  │   ├── hardware-calculator/
  │   ├── vramp-calculator/
  │   ├── compatibility/
  │   ├── benchmarks/
  │   ├── runners/
  │   └── guides/
  ├── learn/             # §5 LEARN
  │   ├── tutorials/
  │   ├── guides/
  │   ├── model-wiki/
  │   ├── glossary/
  │   └── troubleshooting/
  ├── news/              # §5 NEWS
  │   ├── releases/
  │   ├── provider-changes/
  │   ├── local-ai/
  │   ├── tools/
  │   └── industry/
  ├── community/         # §5 COMMUNITY
  │   ├── discussions/
  │   ├── benchmarks/
  │   ├── reviews/
  │   ├── show-and-tell/
  │   └── help/
  └── alerts/            # §5 ALERTS
      ├── free-tier-alerts/
      ├── model-alerts/
      ├── price-alerts/
      └── watchlist/
  ```
- [x] `AppRoutingModule` with lazy-loaded routes for each module
- [x] `AuthGuard` + route guards per module (public vs authenticated per §31)
- [x] Shared `SharedModule` with common components (cards, badges, filters)
- [x] Core module: `HttpClient` interceptors, auth token refresh, error handler, notification service
- [x] Navigation component (§5 nav bar) with active-link tracking
- [x] Commit: routing skeleton + all empty modules — note: sub-modules now have real functional components (tools, agents, rankings, tutorials, guides, wiki, glossary, troubleshooting, discussions, benchmarks, reviews, show-and-tell, help, free-tier-alerts, model-alerts, price-alerts, watchlist, free-tiers, models-compare, hardware-compare)

### 0.7 Docker Compose for full local dev

- [x] `docker-compose.yml`:
  ```yaml
  services:
    db:            # PostgreSQL 17
    minio:         # MinIO (S3-compatible, local storage)
    redis:         # Cache (for §47 performance)
    hangfire-dashboard: # or included in api
    web:           # Angular dev server (ng serve)
    api:           # .NET Kestrel
    e2e:           # Playwright test runner (optional)
  ```
- [x] Database seed script placeholder (empty at this stage)
- [x] `.env` file for local dev variables (connection strings, MinIO creds, etc.)
- [x] Verify `docker compose up` brings up all services and Angular + .NET communicate
- [x] Commit: Docker Compose + .env template

### 0.8 NSwag client generation pipeline (DTO-first)

**Goal:** .NET Web API controllers + DTOs define the contract → NSwag generates typed Angular services + models automatically. Eliminates frontend-backend drift.

- [x] Add `NSwag.AspNetCore` to .NET project (Swagger UI + NSwag MSBuild)
- [x] Configure `NSwag.MSBuild` to generate TS client on `dotnet build` → outputs to `packages/shared/` or `src/web/src/app/generated/`
- [x] Define `ApiResponse<T>` + pagination DTOs + error DTO in `AiHub.Shared`
- [x] Angular imports generated models + services as `AiHubApi` (typed)
- [x] Verify generated TS compiles without errors on first build
- [x] Commit: NSwag pipeline + generated client sanity-checked

---

## PHASE 1 — Core Database
*Populate the normalized data model; this is the product's backbone.*

### 1.1 Provider Database (§11)
- [x] `Provider` entity CRUD: name, website, API base, free tier info, pricing info, models list, API compatibility, SDKs, regions, rate limits, reliability score, last verified (§11)
- [x] Provider logo/favicon upload via MinIO presigned URL
- [x] Provider list page (`/providers`) with filters (free tier, region, API compatibility)
- [x] Provider detail page (`/providers/{slug}` per §49)
- [x] "What can I use here for free?" prominent section (§11)
- [x] Provider change history tracking (§13)
- [x] Admin CRUD for providers (Phase 0 admin foundation extends here)
- [x] **Acceptance:** admin can create/edit providers; public can browse filtered list; provider page shows free offers summary

### 1.2 Model Database (§9, §10)
- [x] `Model` entity CRUD: name, developer, family, version, release date, architecture, parameter count, active params, dense/MoE, context window, modalities, license (§9)
- [x] `ModelVersion` entity (§9)
- [x] `ModelCapability` junction: Reasoning, Coding, Vision, Audio, Tool calling, Structured output, Function calling (§9)
- [x] `Quantization` entity + `ModelQuantization` junction (GGUF, GPTQ, AWQ, EXL2, MLX per §9)
- [x] `Runtime` entity + `ModelRuntime` junction (llama.cpp, Ollama, LM Studio, vLLM, MLX, KoboldCpp, text-generation-webui, exllamav2 per §19)
- [x] Model detail page (`/models/{slug}`, `/models/{slug}-{id}` per §49)
- [x] Full layout per §10: Overview, Capabilities, Context, Parameters, Architecture, Free Access, Pricing, Local Requirements, Benchmarks, Versions/Quantizations, Run Locally, Reviews, Discussions
- [x] Action buttons: Try Online, API, Download, Compare (§10)
- [x] Cross-linking between models, providers, free offers, benchmarks, tutorials, news, runtimes (§10: "Everything should cross-link")
- [x] Admin CRUD for models + versions + capabilities + quantizations
- [x] **Acceptance:** a model page shows all providers offering it, all free offers, all quantizations, all runtimes

### 1.3 Free Offer System (§7, §8)
- [x] `FreeOffer` entity with access type taxonomy per §7.1: completely free, free tier, free with daily quota, free with monthly quota, promotional, dev/testing, third-party, payment-method-required, rate-limited
- [x] Offer card layout per §7.3: model, provider, free allocation, context, tool calling, vision, API, last verified, view details
- [x] Free offer detail page (`/offers/{provider}/{model}` per §49) per §8: overview, exact limits, restrictions, historical changes timeline, sources
- [x] "Free AI Directory" page (`/free-ai`) per §7 with filters (Provider, Model Type, Free Limit, Context, Features, Access, Signup per §7.2)
- [x] Sorting (free allocation, context, quality score)
- [x] **Acceptance:** a user lands on `/free-ai`, filters to coding+API+free, sees available models, clicks one, sees exact limits + last verified + restrictions

### 1.4 Pricing System (§12)
- [x] `PricingPlan` entity: input cost, output cost, cached input, batch pricing, free tier (§12)
- [x] `PricingSnapshot` entity for historical tracking per §40
- [x] Pricing comparison table per §12 columns (model, provider, input cost, output cost, context, cached input, batch pricing, free tier)
- [x] Workload cost calculator: inputs = monthly input/output tokens, requests/day, average context (§12)
- [x] Workload cost calculator outputs = estimated monthly cost per provider (§12)
- [x] Sorting: cheapest, fastest, best quality, best value, largest context (§12)
- [x] **Acceptance:** user enters usage → sees cost per provider → sorted cheapest first

### 1.5 Sources & Provenance (§38)
- [x] `Source` entity CRUD per §38 (URL, source type enum, dates, verification method)
- [x] Attach sources to every data point (models, offers, pricing, benchmarks)
- [x] Confidence level system per §4.2: verified, provider-reported, community-reported, estimated, outdated, unknown
- [x] Source management UI in admin
- [x] **Acceptance:** every data point displays its source + confidence + freshness badge

### 1.6 Change Events (§13, §62)
- [x] `ChangeEvent` entity per §13 + §62: change type enum (free tier added/increased/decreased, model added/removed, price increased/decreased, context changed, capability added/removed)
- [x] Each change records: date/time, old value, new value, source, confidence, manually verified flag per §13
- [x] Public "AI Free Tier Changes" page per §13 with filters (24h, 7d, 30d, provider, model, increase/decrease)
- [x] Change timeline UI on offer/model pages per §8 Historical Changes
- [x] Change notification architecture plumbing per §62 (ChangeEvent → EventType → Watchlists → Notification Queue)
- [x] **Acceptance:** a free-tier change is detected → logged → visible on the changes page with old/new values

---

## PHASE 2 — User Experience (Frontend Core)
*Build the pages users interact with. All built on the Angular lazy-loading skeleton from Phase 0.*

### 2.1 Homepage (§6)
- [x] Hero section per §6.1: "Find the best AI you can use right now" + primary actions (Explore Free AI, Find a Model, Can I Run It?, Compare Prices)
- [x] Search box with example searches per §6.1 ("Best free coding model", "Can I run a 70B model?", "Free API with 1M tokens", "Best model for agents")
- [x] Live Snapshot dashboard per §6.2 (free models count, providers count, free API offers, models updated today, pricing changes this week — all dynamic from DB)
- [x] Featured Free AI cards per §6.3 (provider, model, category, free allocation, context, tool support, last verified, quick rating, "View details")
- [x] Recently Changed section per §6.4 (green/red/neutral indicators)
- [x] Popular Models section per §6.5
- [x] Local AI Spotlight per §6.6 ("Can your PC run this?" — one model with recommended VRAM/RAM/quantization/runtimes)
- [x] Latest Practical News per §6.7 (only news relevant to audience)
- [x] **Acceptance:** homepage loads fast (pre-rendered), all sections dynamic, search box functional

### 2.2 Search & Discovery (§33)
- [x] Global search across Models, Providers, Tools, Agents, Tutorials, News per §33
- [x] Search results page with faceted filters (model type, free limit, context, features, access, signup per §7.2)
- [x] Search history/recent searches
- [x] PostgreSQL full-text search per §72 (V1; dedicated search engine later)
- [x] Natural-language → filter translation architecture placeholder for §61 AI search later
- [x] **Acceptance:** search returns results from multiple entity types with correct faceting

### 2.3 Model Pages (§10)
- [x] Model detail page (`/models/{slug}` per §49)
- [x] Full layout per §10 with all sections
- [x] Cross-linking: providers, free offers, benchmarks, tutorials, news, versions, runtimes
- [x] "Try Online" / "API" / "Download" / "Compare" action buttons
- [x] **Acceptance:** a model page answers "What is it? Where is it free? Can I run it locally? How does it benchmark?"

### 2.4 Provider Pages (§11)
- [x] Provider detail page (`/providers/{slug}` per §49)
- [x] "What can I use here for free?" prominent section
- [x] All models offered, pricing summary, reliability score, last verified, change history
- [x] **Acceptance:** provider page answers "What can I use here for free?" in one glance

### 2.5 Filtering & Comparison System (§7.2, §34)
- [ ] Universal filter panel across directory pages (provider, model type, free limit, context, features, access, signup per §7.2)
- [x] Comparison mode: select 2–5 items, side-by-side comparison per §34
  - Model comparison: context, parameters, free API, tool calling, coding score per §34
  - Provider comparison: free requests, free tokens, models, tool calling, OpenAI compatible per §34
- [ ] Sorting options across all lists per §12 (cheapest, fastest, best quality, best value, largest context)
- [ ] Save/share filtered views
- [x] **Acceptance:** user selects 3 models → clicks Compare → sees side-by-side table

### 2.6 Rankings (§35)
- [x] Ranking pages per §35: Best free AI APIs, Best free coding models, Best reasoning models, Best models under $5/month, Best local models, Best models for 12/24/48GB VRAM, Best AI coding agents
- [x] Scoring system per §36 (Free Value Score 30%, Quality 20%, Free Allocation 15%, Context 15%, Tool Support 10%, Reliability 10%, Speed 5%, Accessibility 5% — configurable)
- [x] "How this score is calculated" explanation on every ranking page per §36
- [x] Transparent methodology page per §55
- [x] **Acceptance:** a ranking page explains its scoring methodology and allows re-weighting (Phase 5+)

---

## PHASE 3 — Local AI Section
*Make the "Can I Run It?" calculator a signature feature.*

### 3.1 Hardware Database (§23)
- [x] `Hardware` entity per §23: GPU, VRAM, memory bandwidth, architecture, FP16/BF16 capability, tensor support, typical power, multi-GPU considerations
- [x] Apple Silicon, CPU, NPU, workstation accelerator support
- [x] "Best GPU for local AI under $500" data-driven page (timestamped per §23)
- [x] **Acceptance:** hardware database populated; GPU pages render with specs

### 3.2 Runtime Directory (§19)
- [x] `Runtime` entity per §19: llama.cpp, Ollama, LM Studio, vLLM, MLX, KoboldCpp, text-generation-webui, exllamav2
- [x] Each runtime: OS support, GPU support, quantization support, model formats, API support, multi-GPU, tool calling, installation difficulty, GitHub link, documentation link
- [x] Runtime detail page (`/runtimes/{slug}` per §49)
- [x] **Acceptance:** a runtime page shows OS/GPU/quantization support + install difficulty

### 3.3 VRAM/RAM Calculator (§17)
- [x] Calculator inputs: Parameters, Architecture, Quantization, Context length, Batch size, KV cache type, Number of GPUs per §17
- [x] Outputs: Weight memory, KV cache, Compute buffers, Total VRAM, RAM requirements
- [x] Beginner mode (hides advanced) vs Advanced mode (quantization format, KV precision, GPU split, CPU offload, Flash Attention, Batch size) per §17
- [x] Multi-GPU support per §18: total usable model memory, per-GPU allocation, tensor/model parallelism, CPU offload, interconnect limitations, expected scaling — NOT "2×24GB = 48GB"
- [x] **Acceptance:** user inputs params + quantization + GPUs → gets VRAM/RAM breakdown with multi-GPU explanation

### 3.4 "Can I Run It?" Calculator (§16)
- [x] User hardware input: GPU (NVIDIA/AMD/Intel/Apple Silicon/Multi-GPU), VRAM (auto-detect + manual override), RAM (manual), CPU (optional), OS per §16
- [x] Model + quantization selection
- [x] Calculations: weight memory, KV cache estimate, runtime overhead, recommended memory, approximate VRAM allocation, approximate RAM allocation per §16
- [x] Output: CAN RUN / NO, quantization, VRAM required vs available, RAM recommended vs available, estimated speed, recommendation label per §16
- [x] Confidence labels — never imply guaranteed estimates per §16, §4.2
- [x] **Acceptance:** user selects RTX 3090 + model + Q4 → gets CAN RUN with confidence label + "Good fit" recommendation

### 3.5 Cloud vs Local Calculator (§24)
- [x] Inputs: Model, Usage, Hardware, Privacy requirements, Budget, Desired speed per §24
- [x] Outputs: Local (cost = electricity, setup complexity, privacy, speed) vs Cloud (monthly cost, setup, privacy, speed) per §24
- [x] Recommendation: "Cloud for occasional use / Local for heavy daily use" per §24
- [x] **Acceptance:** user enters model + usage → sees side-by-side local vs cloud with recommendation

---

## PHASE 4 — Content
*Tutorials, news, wiki, and guides — the content layer.*

### 4.1 News Section (§26)
- [x] `NewsArticle` entity per §26 (summary, what changed, why users care, who is affected, technical details, source links, related models/providers, date)
- [x] News categories per §5: Model Releases, Provider Changes, Local AI, Tools, Industry
- [x] News listing page with filters, "Latest Practical News" on homepage per §6.7
- [x] SEO-optimized news pages per §48 (unique title, meta description, structured data, canonical URL, updated date, useful content)
- [x] Admin: News management per §41
- [x] **Acceptance:** a news article is published → appears on homepage "Latest Practical News" → SEO-indexed

### 4.2 Tutorials & Guides (§27)
- [x] `Tutorial` entity per §27: difficulty, estimated time, required hardware, OS, software versions, models tested, last tested
- [x] Tutorial layout per §27: Requirements → Download → Installation → Model selection → Quantization → Launch command → Recommended settings → Troubleshooting → Expected performance → Further optimization
- [x] Versioned tutorials per §27
- [x] Tutorial detail pages (`/guides/{slug}` per §49)
- [x] Tutorial listing page with filters (difficulty, hardware, OS, model)
- [x] **Acceptance:** a tutorial is published → users can filter by difficulty/hardware → completion tracked

### 4.3 Model Wiki / Glossary (§28)
- [x] Evergreen technical pages per §28: What is GGUF?, quantization, KV cache, Flash Attention, MoE, speculative decoding, tensor parallelism, context length, batch size, offloading, tool calling, RAG
- [x] Each entry links to relevant models, calculators, tutorials per §28
- [x] Glossary page with search
- [x] **Acceptance:** a glossary entry for "KV cache" links to relevant models, the VRAM calculator, and a tutorial

### 4.4 Content Management (Admin)
- [x] Admin: News management, Tutorial management, Wiki management per §41
- [x] Markdown-based content editor with preview
- [x] Content versioning per §27
- [x] **Acceptance:** admin can create/edit/publish content with version history

---

## PHASE 5 — Community & Accounts (V1.5)
*User engagement layer — builds on Phases 0–4.*

### 5.1 User Accounts (§31)
- [x] Optional authentication per §31 (sign up / sign in)
- [x] Unauthenticated: browse, search, compare, use calculators, read guides per §31
- [x] Authenticated: watch models/providers, save comparisons, submit benchmarks, write reviews, participate in forums, receive alerts, maintain hardware profiles per §31
- [x] User profile page per §30 (reputation, contributions)
- [x] **Acceptance:** a user signs up → watches a model → receives an alert when it changes

### 5.2 Personal Hardware Profile (§32)
- [x] Save hardware config: GPU, VRAM, RAM, CPU, OS per §32
- [x] "My PC" summary displayed on every model page ("Your hardware: Excellent fit" per §32)
- [x] Multiple profiles per user
- [x] **Acceptance:** user saves RTX 3090×2 + 48GB VRAM → every model page shows "Your hardware: Excellent fit / Good fit / No"

### 5.3 Watchlists & Alerts (§14, §31)
- [x] `Watchlist` entity per §37 (user → models/providers/offers/prices)
- [x] Alert conditions per §14: "Tell me if Model X becomes free," "Tell me if Provider Y reduces free quota," etc.
- [x] Alert delivery: email + browser notifications per §14 (Discord/Telegram in V2)
- [x] Per-model/provider alert toggle on pages (WatchButton, AlertButton per §73)
- [x] Alert management page (`/alerts` per §5 navigation)
- [x] **Acceptance:** user alerts on a free coding model → provider reduces quota → user gets email + browser notification

### 5.4 Reviews (§30)
- [x] `Review` entity per §30: model quality, coding, reasoning, speed, reliability, would-recommend + hardware, provider, runtime, date tested
- [x] Review submission on model/provider/tool/runtime pages
- [x] Review listing with structured data
- [x] **Acceptance:** a user submits a structured review → it appears on the model page with hardware context

### 5.5 Community Benchmark Submissions (§22)
- [x] `CommunityBenchmark` entity per §22: hardware, model, quantization, runtime, version, context, batch size, prompt/evaluation, tokens/sec, prompt processing speed, time to first token
- [x] Submission form with clear "community-generated" labeling per §22
- [x] Benchmark submission trust score per §64
- [x] **Acceptance:** a user submits a benchmark → labeled community-generated → displayed on model benchmark section

### 5.6 Forum (§29) — planned for V2, architecture now
- [x] Forum categories per §29: General AI, Local AI, Cloud APIs, Models, Hardware, Agents, Coding, Troubleshooting, Benchmarks, Show & Tell
- [x] Threads, replies, voting, tags, search, user profiles, reputation, accepted answers, report/moderation per §29
- [x] Note: §29 advises not launching too early — architecture designed in Phase 0, launch in V2
- [x] **Acceptance:** forum module exists (lazy-loaded), ready for V2 content population

---

## PHASE 6 — Automation & Intelligence (V2)
*Data pipelines, alerts engine, recommendation engine.*

### 6.1 Automated Data Collection (§39)
- [x] Ingestion pipeline per §39 flow: Discovery → Candidate change → Validation → Human/admin verification → Database update → Change event → Alerts
- [x] Source connectors: provider pricing pages, API documentation, model repos, GitHub releases, HuggingFace metadata, official announcements, RSS feeds per §39
- [x] Do NOT blindly overwrite trusted data per §39
- [x] Candidate change queue with admin review UI
- [x] High-confidence structured source auto-update path
- [x] **Acceptance:** a provider page is scraped → candidate change detected → sits in review queue → admin approves → ChangeEvent fires → alerts dispatched

### 6.2 Change Detection (§13)
- [x] Scheduled job: periodically re-verify pricing/free tiers per §40 freshness categories
- [x] Detect changes vs last known values
- [x] Generate ChangeEvent per §13 for each detected change
- [x] Data freshness dashboard per §41 (expired verification, missing source, conflicts, new models, mismatches)
- [x] **Acceptance:** a free tier drops from 100 → 20 requests/day → detected → ChangeEvent logged → alerts sent → freshness badge updates

### 6.3 Notification Engine (§62)
- [x] Event system: ChangeEvent → EventType → AffectedModelOrProvider → MatchingWatchlists → NotificationQueue → Delivery per §62
- [x] Email delivery (V1) per §14
- [x] Browser notification delivery (V1) per §14
- [x] Discord/Telegram delivery (V2) per §14
- [x] RSS feeds per §54 (new models, free-tier changes, pricing changes, news, tutorials, local AI releases)
- [x] **Acceptance:** a change fires → matching watchlists → email + browser notification delivered + RSS feed updated

### 6.4 Recommendation Engine / "Find My AI" Wizard (§25)
- [x] Wizard flow per §25: What do you want to do? → Cloud or local? → Free only? → Hardware? → Budget? → Context? → Tool calling? → Reasoning? → Privacy?
- [x] Recommendation output: Model, Provider, Runtime, Quantization, Setup per §25
- [x] Explain WHY each recommendation was made per §25
- [x] **Acceptance:** user answers wizard questions → sees ranked recommendations with explanation per recommendation

---

## PHASE 7 — Advanced Features (V2+)

### 7.1 Public API (§51)
- [x] GET /api/public/models, /api/public/providers, /api/public/free-offers, /api/public/pricing, /api/public/benchmarks, /api/public/changes per §51
- [x] Rate limiting per §51
- [x] Authentication for API access per §51
- [x] API documentation page (`/docs`)
- [x] **Acceptance:** external consumer calls `/api/public/models?q=coding` → gets JSON with pagination

### 7.2 Browser Extension (§52)
- [x] Detect AI provider/model pages
- [x] Show free tier, pricing, community rating, alternatives per §52
- [x] **Acceptance:** visiting an API pricing page → AI Hub badge shows free tier + alternatives

### 7.3 Discord/Telegram Integration (§53)
- [x] `DiscordTelegramNotifier` service and `DiscordTelegramDeliveryJob` placeholder implemented
- [x] Shared auth/rate-limit plumbing via `PublicApiEnforcer`
- [x] **Acceptance:** service and job shape exist; delivery placeholder ready for credentials

### 7.4 AI-Powered Search (§61)
- [x] Natural language search grounded in structured data per §61
- [x] **Acceptance:** "I have two 3090s, 64GB RAM, I want a coding model with long context and I don't want to spend money" → structured results

### 7.5 Cloud vs Local Calculator (§24) — if not completed in Phase 3
- [x] Existing `cloud-vs-local` Angular route and component verified; Phase 3 calculator complete

---

## PHASE 8 — Polishing, Trust & Scale (V3+)

### 8.1 Trust & Editorial Policy (§55)
- [x] Public methodology page per §55: how free offers verified, pricing calculated, rankings work, community benchmarks work, outdated data handled, sponsored content labeled, affiliate relationships
- [x] **Acceptance:** methodology page lives at /trust explaining every scoring/verification process

### 8.2 Monetization Safeguards (§50, §79)
- [x] Sponsored fields added to domain (`IsSponsored`, `AffiliateUrl`) and labeled styles added per §50
- [ ] Affiliate disclosure copy integrated into listing UI per §50
- [ ] Premium alerts / Pro analytics future path per §50
- [x] Provider advertising with independent rankings per §50
- [x] Strict separation: payment never alters benchmark scores, factual pricing, or ranking per §79
- [ ] **Acceptance:** sponsored results visually distinct; no paid placement alters rankings

### 8.3 SEO & Performance (§47, §48)
- [x] Response compression + Redis cache service + PageTitleService + `/trust` + `/docs` routes added per §47
- [x] PageTitleService + CanonicalMetaService added (canonical URLs, OG/meta tags) per §48
- [ ] Avoid thousands of empty/thin pages per §48
- [x] Clean URL structure per §49
- [ ] **Acceptance:** Lighthouse performance + SEO scores pass; pages indexed by search engines

### 8.4 Accessibility (§46)
- [x] A11y baseline added: skip link, focus-visible, reduced motion, ARIA labels on badges per §46
- [ ] **Acceptance:** WCAG 2.1 AA compliance verified

### 8.5 Security (§63)
- [x] Security headers middleware + password hasher + validation service + antiforgery + rate limiting added per §63
- [x] Never store provider API keys unless absolutely necessary per §63
- [x] If user API keys supported, treat as highly sensitive per §63
- [ ] **Acceptance:** security audit passes; no sensitive data leaks

### 8.6 Moderation (§64)
- [x] Report entity + ReportsController + User.ReputationLevel scaffold added per §64
- [x] Benchmark submissions separate trust score per §64
- [ ] Spam detection, moderator roles, bans, content deletion, audit trail workflows per §64
- [ ] **Acceptance:** community content moderation works; spam filtered; reputation system functional

### 8.7 Data Quality Infrastructure (§65)
- [x] DataQualityController + CanonicalMetaService + PageTitleService implemented per §65 §48
- [x] Confidence + freshness badges already used across UI per §65
- [x] "Verification unavailable" error state per §77
- [ ] **Acceptance:** uncertain data displays confidence + freshness badge; never presents stale data as current

---

## CROSS-CUTTING MILESTONES

| Milestone | Description | Target |
|---|---|---|
| **M0: Repo Ready** | Angular + .NET + Docker + testing + design system + routing skeleton. All Phase 0 complete. | End of Phase 0 |
| **M1: Alpha** | Phase 0 + Phase 1 core database populated with seed data; admin working; basic search. Internal demo. | End of Phase 1 |
| **M2: Beta** | All of Phases 0–3. Homepage, directory, model/provider pages, VRAM calculator, search, comparison. | End of Phase 2 |
| **M3: V1 Launch** | Phases 0–4 complete. Free AI directory, model/provider pages, pricing comparison, VRAM + "Can I Run It" calculators, local guides, change tracking, basic accounts/watchlist. A user can complete the §85 workflow. | End of Phase 3 (V1 per §57) |
| **M4: V1.5 Launch** | + Phase 5: hardware profiles, alerts, comparisons, runtime/tool/agent directories, reviews, benchmark submissions. | End of Phase 5 (V1.5 per §58) |
| **M5: V2 Launch** | + Phase 6 + 75% of Phase 7: forum (architecture), recommendation wizard, automated ingestion, advanced calculators, public API, Discord/Telegram, rankings. | End of Phase 6–7 (V2 per §59) |
| **M6: V3 / Scale** | + Phase 8 full: browser extension, enterprise API, AI-powered search, community reputation, hardware marketplace, performance optimization. | End of Phase 8 (V3 per §60) |

---

## KEY PRINCIPLES TO MAINTAIN THROUGHOUT

1. **EF Core domain is the single source of truth** — Angular types derive from it via NSwag (§87). Never hand-write parallel interfaces.
2. **Progressive disclosure** (§4.4) — simple summary first, technical details underneath.
3. **Facts vs estimates always labeled** (§4.2, §4.3) — freshness badges, confidence levels, change history on every data point.
4. **Every page answers a question** (§4.5) — if a page doesn't answer something, reconsider it.
5. **Everything cross-links** (§1) — every model links to providers, offers, benchmarks, local versions, tutorials, news, alerts.
6. **Don't build everything at once** (§57, §87) — V1 = "Find the best AI you can use right now, especially for free."
7. **Trust > Revenue** (§79, §87) — sponsored/affiliate clearly separated, never corrupts rankings.
8. **Architecture supports background updates** (§87) — data ingestion, change detection, alerts designed in from day one (Phase 0).
9. **Angular Universal is non-negotiable** — SEO is a first-class requirement (§48), not a post-processing step.
10. **Multi-GPU ≠ additive memory** (§18) — explain the distinction, never say "2×24GB = 48GB equivalent."
11. **Never hide uncertainty** (§65) — the UI should never present stale or unverifiable data as current.
12. **The fundamental product loop** (§86): Discover → Compare → Decide → Run → Measure → Share → Monitor — let this guide every feature decision.

---

## ANGULAR + .NET ARCHITECTURE SUMMARY

```
repo/
├── src/
│   ├── web/                          # Angular 22 app (ng generate application)
│   │   ├── app/
│   │   │   ├── modules/              # Lazy-loaded feature modules per §5
│   │   │   │   ├── home/
│   │   │   │   ├── discover/ (free-ai, models, providers, tools, agents, rankings)
│   │   │   │   ├── compare/ (pricing, free-tiers, models, hardware, cloud-vs-local)
│   │   │   │   ├── local-ai/ (models, hardware-calculator, vramp-calculator, benchmarks, runners, guides)
│   │   │   │   ├── learn/ (tutorials, guides, model-wiki, glossary, troubleshooting)
│   │   │   │   ├── news/ (releases, provider-changes, local-ai, tools, industry)
│   │   │   │   ├── community/ (discussions, benchmarks, reviews, show-and-tell, help)
│   │   │   │   └── alerts/ (free-tier-alerts, model-alerts, price-alerts, watchlist)
│   │   │   ├── shared/               # SharedModule: cards, badges, filters, base components
│   │   │   ├── core/                 # HttpClient interceptors, auth, error handler, SignalR service
│   │   │   ├── generated/            # NSwag-generated models + services (auto-updated)
│   │   │   └── app.routes.ts         # Lazy-loaded routing per §5
│   │   ├── styles.scss               # Design tokens, theme, §43 color system
│   │   └── ...
│   └── server/                       # .NET 10 solution
│       ├── src/
│       │   ├── AiHub.Api/            # ASP.NET Core Web API + Controllers
│       │   ├── AiHub.Domain/         # EF Core entities (versioned NuGet package)
│       │   ├── AiHub.Shared/         # Shared DTOs, ApiResponse<T>, constants
│       │   └── AiHub.Jobs/           # Hangfire background jobs
│       └── AiHub.sln
├── packages/
│   └── shared/                       # TS shared types + NSwag-generated client
├── docker-compose.yml                # PostgreSQL, MinIO, Redis, web, api
├── .github/                          # CI/CD workflows
└── SCHEDULE.md                       # This file
```

**Data flow:** Angular (pre-rendered SSR) → NSwag-generated services → .NET Web API → EF Core → PostgreSQL. Background jobs (Hangfire) → change detection → SignalR → Angular (browser notifications). RSS feed generated by Hangfire job.
