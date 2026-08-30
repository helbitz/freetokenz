# AI Hub --- Product & Design Specification

## Master Idea / Product Definition Document

**Version:** 1.0\
**Date:** August 30, 2026\
**Purpose:** This document is intended to be given to another AI
coding/design agent as the primary product and design specification for
building the website.

------------------------------------------------------------------------

# 1. Executive Summary

Build a modern web platform centered around **discovering, comparing,
monitoring, and learning about AI models and AI infrastructure**.

The original core idea is simple:

> Give users one place where they can see what free cloud AI models/API
> offers are currently available, what the limits are, which providers
> offer them, and which options are actually useful.

The product should grow beyond a static directory into a practical **AI
discovery and decision-making platform** for people who use AI
seriously, especially:

-   Developers
-   AI hobbyists
-   Local-LLM users
-   Coding-agent users
-   Students
-   Researchers
-   AI power users
-   People trying to minimize API costs
-   People deciding whether to run a model locally or through the cloud

The site should not primarily compete as a generic AI news site. Its
identity should be:

> **A practical operating directory for AI users.**

The platform should connect several datasets and experiences:

1.  Free cloud AI/API offers
2.  AI model database
3.  AI API pricing comparison
4.  Free-tier change tracking
5.  Local AI/model information
6.  Hardware compatibility and inference calculators
7.  Benchmarks
8.  AI software/tool directory
9.  AI agent directory
10. Tutorials and technical guides
11. Focused AI news
12. Community benchmarks and discussions
13. Personalized alerts and recommendations

The most important principle is that these areas should **feed one
another** rather than exist as disconnected pages.

Example:

> A new model is released\
> → model is added to database\
> → providers offering it are recorded\
> → free access is identified\
> → pricing/free-tier information is recorded\
> → benchmark information is added\
> → local versions/quantizations are linked\
> → hardware requirements are estimated\
> → tutorials can be attached\
> → news article announces the release\
> → users can subscribe to alerts\
> → community members submit benchmarks and reviews

This interconnected model is the long-term competitive advantage.

------------------------------------------------------------------------

# 2. Product Vision

## 2.1 Vision Statement

Create the place an AI user visits when they ask:

> **"What AI can I use right now, what will it cost me, can I run it
> locally, and how do I actually use it?"**

The platform should make AI infrastructure understandable without
requiring users to manually research dozens of provider websites, model
cards, GitHub repositories, pricing pages, benchmark sites, and Reddit
discussions.

------------------------------------------------------------------------

# 3. Target Audience

## 3.1 Primary Users

### AI Power Users

People who already know what LLMs, APIs, inference, quantization,
context windows, and agents are.

They care about: - Free limits - Token limits - Speed - Model quality -
Reliability - Context windows - Tool calling - API compatibility -
Provider availability

### Local AI Users

Users running models on: - RTX GPUs - AMD GPUs - Apple Silicon - CPUs -
Multi-GPU systems

They care about: - VRAM - RAM - Quantization - GGUF - GPTQ - AWQ -
EXL2 - llama.cpp - Ollama - LM Studio - vLLM - MLX - Token generation
speed

### Developers

People looking for: - Coding models - APIs - Embeddings - Vision
models - Reasoning models - Agent frameworks - Tool calling - RAG
infrastructure

### Cost-Conscious Users

Users who want: - Free models - Free API tiers - Cheap models - Cost
calculators - Best price/performance

------------------------------------------------------------------------

# 4. Core Product Principles

## 4.1 Accuracy Over Hype

The site should prioritize useful factual information over marketing
language.

Do not simply repeat:

> "The world's most powerful AI model."

Instead show: - Benchmarks - Context - Pricing - Limits - Availability -
Tool support - Real-world reports

## 4.2 Clearly Separate Facts From Estimates

Every data point should ideally have a status such as:

-   Verified
-   Provider-reported
-   Community-reported
-   Estimated
-   Outdated
-   Unknown

Never present estimated hardware requirements or token speeds as
guaranteed facts.

## 4.3 Track Time

AI pricing and free tiers change frequently.

Data should have: - Last verified date - Previous value - New value -
Change history

A provider changing from 100 requests/day to 20 requests/day should be
visible.

## 4.4 Practicality Over Complexity

The site can expose advanced technical information, but basic users
should not need to understand it.

Use progressive disclosure: - Simple summary first - Technical details
underneath

## 4.5 Every Page Should Answer a Question

Examples:

-   "What free AI APIs exist?"
-   "Which model is cheapest?"
-   "Can I run this model?"
-   "What model is best for coding?"
-   "What changed this week?"
-   "Which provider has the largest free tier?"

------------------------------------------------------------------------

# 5. Proposed Information Architecture

Top-level navigation:

``` text
HOME

DISCOVER
├── Free AI
├── Models
├── Providers
├── AI Tools
├── AI Agents
└── Rankings

COMPARE
├── API Pricing
├── Free Tiers
├── Models
├── Hardware
└── Cloud vs Local

LOCAL AI
├── Models
├── Hardware Calculator
├── VRAM/RAM Calculator
├── Compatibility
├── Benchmarks
├── Runners
└── Guides

LEARN
├── Tutorials
├── Guides
├── Model Wiki
├── Glossary
└── Troubleshooting

NEWS
├── Model Releases
├── Provider Changes
├── Local AI
├── Tools
└── Industry

COMMUNITY
├── Discussions
├── Benchmarks
├── Reviews
├── Show & Tell
└── Help

ALERTS
├── Free Tier Alerts
├── Model Alerts
├── Price Alerts
└── Personal Watchlist
```

Not all sections need to exist in V1.

------------------------------------------------------------------------

# 6. Homepage

The homepage should immediately communicate what the platform does.

## 6.1 Hero

Suggested concept:

> **Find the best AI you can use right now.**
>
> Compare free AI APIs, models, pricing, local hardware requirements,
> and more.

Primary actions: - Explore Free AI - Find a Model - Can I Run It? -
Compare Prices

Search box:

> "Search models, providers, tools, or ask what you need..."

Potential example searches: - "Best free coding model" - "Can I run a
70B model?" - "Free API with 1M tokens" - "Best model for agents"

## 6.2 Live Snapshot

A compact dashboard:

-   X free models
-   X providers
-   X free API offers
-   X models updated today
-   X pricing changes this week

These numbers should be generated dynamically from the database.

## 6.3 Featured Free AI

Cards showing currently attractive free offers.

Each card: - Provider - Model - Model category - Free allocation -
Context - Tool support - Last verified - Quick rating - "View details"

## 6.4 Recently Changed

Show changes such as:

> Provider X increased daily limit

> Provider Y removed model Z

> Model A became available for free

Use clear green/red/neutral change indicators.

## 6.5 Popular Models

Display models currently receiving the most views/searches.

## 6.6 Local AI Spotlight

Example:

> "Can your PC run this?"

Show one model with: - Recommended VRAM - Recommended RAM - Approximate
quantization - Supported runtimes

## 6.7 Latest Practical News

Only news relevant to the site's audience.

Avoid generic AI celebrity/company news unless it affects models, APIs,
pricing, infrastructure, or users.

------------------------------------------------------------------------

# 7. Free AI Directory

This is the primary feature.

## 7.1 Purpose

Show users what cloud AI models can currently be accessed at no monetary
cost.

The word "free" must be defined carefully.

Possible access types:

-   Completely free
-   Free tier
-   Free with daily quota
-   Free with monthly quota
-   Promotional free access
-   Free for development/testing
-   Free through a third-party platform
-   Free but requires payment method
-   Free but rate-limited

## 7.2 Directory Filters

Filters should include:

### Provider

-   Provider name
-   Aggregator
-   Hosting platform

### Model Type

-   Text
-   Reasoning
-   Coding
-   Vision
-   Audio
-   Image
-   Embedding
-   Multimodal

### Free Limit

-   Requests/day
-   Requests/minute
-   Tokens/day
-   Tokens/month
-   Credits/month

### Context

-   8K
-   32K
-   128K
-   256K+
-   Unknown

### Features

-   Tool calling
-   Function calling
-   Structured output
-   Vision
-   Streaming
-   JSON mode
-   Reasoning
-   System prompts

### Access

-   API
-   Web interface
-   OpenAI-compatible API
-   SDK
-   CLI

### Signup

-   No account
-   Account required
-   Phone verification
-   Payment method required

## 7.3 Free Offer Card

Each offer should display:

``` text
MODEL NAME
Provider

FREE
X requests/day
or
X tokens/month

Context: 128K
Tool Calling: YES
Vision: YES
API: YES

Last verified: 2 hours ago

[View Offer]
```

Do not overload the card.

------------------------------------------------------------------------

# 8. Free Tier Detail Page

Every provider/model combination should have a dedicated offer page.

Example structure:

## Overview

-   Model
-   Provider
-   Access method
-   Free allocation

## Exact Limits

``` text
Requests:
20 / minute

Requests:
1,500 / day

Input:
1M tokens / month

Output:
500K tokens / month
```

Where exact limits are unknown, explicitly say so.

## Restrictions

Examples: - Commercial use restrictions - Geographic restrictions -
Model-specific limitations - Queueing - Reduced priority - No batch
API - No tool calling

## Historical Changes

Timeline:

``` text
Aug 30
Free tier: 100 requests/day

Aug 22
Free tier: 200 requests/day

Aug 10
Model added
```

## Sources

Every important data point should have a source reference and date.

------------------------------------------------------------------------

# 9. Model Database

Create a normalized model database independent of providers.

A model can exist on multiple providers.

## 9.1 Model Fields

Core: - Name - Developer - Family - Version - Release date -
Architecture - Parameter count - Active parameters - Dense/MoE - Context
window - Modalities - License

Capabilities: - Reasoning - Coding - Vision - Audio - Tool calling -
Structured output - Function calling

Local: - GGUF availability - GPTQ availability - AWQ availability - EXL2
availability - MLX availability - Recommended quantizations - VRAM
estimates - RAM estimates - Supported runtimes

Cloud: - Providers - Free offers - Paid pricing - Regions - API
compatibility

Benchmarks: - Coding score - Reasoning score - Math score - General
score - Community benchmarks

------------------------------------------------------------------------

# 10. Model Page

A model page should be one of the site's strongest pages.

Suggested layout:

``` text
MODEL NAME
Developer
★★★★★ / Community Score

[Try Online] [API] [Download] [Compare]

OVERVIEW

Capabilities

CONTEXT
128K

PARAMETERS
32B

ARCHITECTURE
MoE

FREE ACCESS
Provider A
Provider B

PRICING
...

LOCAL REQUIREMENTS
...

BENCHMARKS
...

VERSIONS / QUANTIZATIONS
...

RUN LOCALLY
...

REVIEWS
...

DISCUSSIONS
...
```

Everything should cross-link.

------------------------------------------------------------------------

# 11. Provider Database

Each provider gets a profile.

Information: - Provider name - Website - API - Free tier - Pricing -
Models - API compatibility - SDKs - Regions - Rate limits -
Reliability/community score - Last verified - Change history

Provider page:

> "What can I use here for free?"

should be a prominent section.

------------------------------------------------------------------------

# 12. API Pricing Comparison

Users should be able to compare models based on a workload.

## Basic comparison

Columns: - Model - Provider - Input cost - Output cost - Context -
Cached input - Batch pricing - Free tier

## Workload calculator

Inputs:

``` text
Monthly input tokens
Monthly output tokens
Requests/day
Average context
```

Output:

``` text
Estimated monthly cost

Provider A: $0
Provider B: $4.82
Provider C: $12.10
Provider D: $28.30
```

Allow sorting by: - Cheapest - Fastest - Best quality - Best value -
Largest context

------------------------------------------------------------------------

# 13. Free Tier Change Tracking

This is a major differentiating feature.

Store every important change.

Change types: - Free tier added - Free tier increased - Free tier
decreased - Model added - Model removed - Price increased - Price
decreased - Context changed - API capability added - API capability
removed

Each change should record: - Date/time - Old value - New value -
Source - Confidence - Whether manually verified

Create a public:

## "AI Free Tier Changes"

page.

Filters: - Last 24 hours - Last 7 days - Last 30 days - Provider -
Model - Increase/decrease

------------------------------------------------------------------------

# 14. Alerts

Allow users to watch:

-   Provider
-   Model
-   Free offer
-   Price
-   Tool
-   Agent

Alert conditions:

> "Tell me if Model X becomes free."

> "Tell me if Provider Y reduces its free quota."

> "Tell me if this model becomes available in an API."

> "Tell me if a cheaper provider appears."

Delivery: - Email - Browser notification - Discord - Telegram - RSS

V1 can start with email/browser notifications.

------------------------------------------------------------------------

# 15. Local AI Section

The local AI section should be practical.

Main areas:

-   Models
-   Hardware
-   Compatibility
-   Runners
-   Quantization
-   Benchmarks
-   Guides

------------------------------------------------------------------------

# 16. "Can I Run It?" Calculator

This should become a signature feature.

## User Hardware Input

GPU: - NVIDIA model - AMD model - Intel model - Apple Silicon - Multiple
GPUs

VRAM: - Automatically known where possible - Manual override

RAM: - Manual input

CPU: - Optional

OS: - Windows - Linux - macOS

## Model Input

Select model and quantization.

Calculate:

-   Weight memory
-   KV cache estimate
-   Runtime overhead
-   Recommended memory
-   Approximate VRAM allocation
-   Approximate RAM allocation

Output:

``` text
CAN RUN

Q4_K_M

VRAM
24 GB required
Your VRAM
24 GB

RAM
~18 GB recommended
Your RAM
64 GB

Estimated speed
~XX tok/s

Recommendation:
Good fit
```

Use confidence labels.

Never imply the estimate is guaranteed.

------------------------------------------------------------------------

# 17. VRAM / RAM Calculator

Separate from the model-specific compatibility tool.

Inputs: - Parameters - Architecture - Quantization - Context length -
Batch size - KV cache type - Number of GPUs

Output: - Weight memory - KV cache - Compute buffers - Total VRAM - RAM
requirements

Advanced mode should expose: - Quantization format - KV precision - GPU
split - CPU offload - Flash Attention - Batch size

Beginner mode should hide these.

------------------------------------------------------------------------

# 18. Multi-GPU Support

The calculator must understand that multiple GPUs can combine memory
capacity in many inference configurations, while compute scaling depends
heavily on backend, architecture, interconnect, and workload.

Do not simply say:

> 2 × 24GB = equivalent to a 48GB GPU.

Instead explain:

-   Total usable model memory
-   Per-GPU allocation
-   Tensor/model parallelism
-   CPU offload
-   Interconnect limitations
-   Expected scaling

This distinction is important.

------------------------------------------------------------------------

# 19. Local Runtime Directory

Track tools such as:

-   llama.cpp
-   Ollama
-   LM Studio
-   vLLM
-   MLX
-   KoboldCpp
-   text-generation-webui
-   exllamav2
-   other relevant runtimes

For each: - OS support - GPU support - Quantization support - Model
formats - API support - Multi-GPU - Tool calling - Installation
difficulty - GitHub/project link - Documentation link

------------------------------------------------------------------------

# 20. AI Tools Directory

Create a directory for AI-related software.

Categories: - Coding assistants - IDEs - Agent frameworks - RAG - Vector
databases - Model runners - Image generation - Video - Audio -
Transcription - Evaluation - Prompt tools - Workflow automation

Each listing should include: - Free/open source status - Local/cloud -
Supported models - OS - License - Pricing - Main capabilities -
Community rating

------------------------------------------------------------------------

# 21. AI Agent Directory

This is a separate directory because agents are becoming a major use
case.

Categories: - Coding agents - Browser agents - Research agents -
Autonomous agents - Multi-agent systems - Local agents - Workflow agents

Track: - Local models - Cloud models - Tool support - Browser control -
Shell access - File access - Multi-agent - MCP support - Memory - RAG -
Human approval - Open source - License

Include a strong safety note for agents capable of executing shell
commands, browsing, or modifying files.

------------------------------------------------------------------------

# 22. Benchmark Database

There should be two kinds of benchmarks.

## Official/Synthetic Benchmarks

Store scores from published evaluations.

## Community Benchmarks

Allow users to submit:

``` text
Hardware
CPU
GPU
VRAM
RAM

Model
Quantization
Runtime
Version

Context
Batch size

Prompt/evaluation
Tokens/sec
Prompt processing speed
Time to first token
```

Submissions should be clearly labeled as community-generated.

------------------------------------------------------------------------

# 23. Hardware Database

Build a database of hardware useful for AI inference.

Track: - GPU - VRAM - Memory bandwidth - Architecture - FP16/BF16
capability - Tensor support - Typical power - Multi-GPU considerations

Eventually include: - Apple Silicon - CPUs - NPUs - Workstation
accelerators

Potential feature:

> "Best GPU for local AI under \$500"

This should be data-driven and clearly timestamped because hardware
pricing changes.

------------------------------------------------------------------------

# 24. Cloud vs Local Comparison

Create a calculator that helps users decide:

> "Should I run this locally or use an API?"

Inputs: - Model - Usage - Hardware - Privacy requirements - Budget -
Desired speed

Output:

``` text
LOCAL
Estimated cost: electricity only
Setup complexity: Medium
Privacy: High
Speed: Medium

CLOUD
Estimated monthly cost: $XX
Setup complexity: Low
Privacy: Provider-dependent
Speed: High

Recommendation:
Cloud for occasional use
Local for heavy daily use
```

------------------------------------------------------------------------

# 25. Recommendation Engine

Create a "Find My AI" wizard.

Questions:

1.  What do you want to do?

    -   Coding
    -   Chat
    -   Research
    -   Agents
    -   Image
    -   Vision
    -   Audio
    -   RAG

2.  Cloud or local?

3.  Free only?

4.  Hardware?

5.  Budget?

6.  Context requirement?

7.  Need tool calling?

8.  Need reasoning?

9.  Need privacy?

Then recommend: - Model - Provider - Runtime - Quantization - Setup

Explain **why** the recommendation was made.

------------------------------------------------------------------------

# 26. News Section

News should be specialized.

Prioritize: - Model releases - API changes - Pricing changes - Free-tier
changes - New runtimes - Major open-source releases -
Quantization/inference developments - Benchmark developments

Each article should contain: - Summary - What changed - Why users care -
Who is affected - Technical details - Source links - Related
models/providers - Date

Avoid low-value AI SEO spam.

------------------------------------------------------------------------

# 27. Tutorials and Guides

Tutorials should be actionable.

Each guide should have:

``` text
Difficulty
Estimated time
Required hardware
Operating system
Software versions
Models tested
Last tested
```

Example:

> Run a 32B model on 24GB VRAM

Sections: 1. Requirements 2. Download 3. Installation 4. Model selection
5. Quantization 6. Launch command 7. Recommended settings 8.
Troubleshooting 9. Expected performance 10. Further optimization

All tutorials should be versioned where necessary.

------------------------------------------------------------------------

# 28. Model Wiki

Create evergreen technical pages.

Topics: - What is GGUF? - What is quantization? - What is KV cache? -
What is Flash Attention? - What is MoE? - What is speculative
decoding? - What is tensor parallelism? - What is context length? - What
is batch size? - What is offloading? - What is tool calling? - What is
RAG?

Each glossary entry should link to relevant models, calculators, and
tutorials.

------------------------------------------------------------------------

# 29. Community

Add the forum after the core database is useful.

Categories: - General AI - Local AI - Cloud APIs - Models - Hardware -
Agents - Coding - Troubleshooting - Benchmarks - Show & Tell

Features: - Threads - Replies - Voting - Tags - Search - User profiles -
Reputation - Accepted answers - Report/moderation system

Do not launch a forum too early if there is insufficient traffic to keep
it active.

------------------------------------------------------------------------

# 30. Community Reviews

Users can review: - Models - Providers - AI tools - Runtimes

Reviews should collect structured data rather than only star ratings.

Example:

``` text
Model quality: 9/10
Coding: 10/10
Reasoning: 8/10
Speed: 7/10
Reliability: 9/10
Would recommend: YES
```

Allow users to specify: - Hardware - Provider - Runtime - Date tested

------------------------------------------------------------------------

# 31. User Accounts

Accounts should initially be optional.

Unauthenticated users can: - Browse - Search - Compare - Use
calculators - Read guides

Authenticated users can: - Watch models - Watch providers - Save
comparisons - Submit benchmarks - Write reviews - Participate in
forums - Receive alerts - Maintain hardware profiles

------------------------------------------------------------------------

# 32. Personal Hardware Profile

Users should eventually be able to save:

``` text
My PC

GPU:
RTX 3090 ×2

VRAM:
48GB

RAM:
64GB

CPU:
...

OS:
Windows
```

Then every model page can display:

> **Your hardware: Excellent fit**

This makes the platform substantially more useful.

------------------------------------------------------------------------

# 33. Search

Search should be central.

Search across: - Models - Providers - Tools - Agents - Tutorials -
News - Forum posts

Support natural-language searches eventually.

Example:

> "free coding model with at least 100K context"

The search engine should translate that into filters.

------------------------------------------------------------------------

# 34. Comparison System

Allow users to select 2--5 things and compare.

Model comparison:

``` text
                Model A   Model B   Model C
Context           128K      256K      64K
Parameters         32B       70B       14B
Free API            Yes       No        Yes
Tool Calling        Yes       Yes       No
Coding             9/10      9.5/10    8/10
```

Provider comparison:

``` text
                Provider A Provider B Provider C
Free requests        ...
Free tokens          ...
Models               ...
Tool calling         ...
OpenAI compatible    ...
```

------------------------------------------------------------------------

# 35. Rankings

Create useful dynamic rankings.

Examples: - Best free AI APIs - Best free coding models - Best reasoning
models - Best models under \$5/month - Best local models - Best models
for 12GB VRAM - Best models for 24GB VRAM - Best models for 48GB VRAM -
Best AI coding agents - Cheapest capable model - Best price/performance

Ranking methodology should be transparent.

Never present arbitrary rankings as objective truth.

------------------------------------------------------------------------

# 36. Scoring System

Consider an internal score for offers/models.

Example:

``` text
Free Value Score
30% Quality
20% Free Allocation
15% Context
10% Tool Support
10% Reliability
10% Speed
5% Accessibility
```

The exact weighting should be configurable.

Every ranking should provide:

> "How this score is calculated"

Allow users to change weighting eventually.

------------------------------------------------------------------------

# 37. Data Architecture

The database should be relational and normalized.

Core entities:

``` text
Model
ModelVersion
Provider
ProviderModel
FreeOffer
PricingPlan
PricingSnapshot
FreeTierSnapshot
Capability
ModelCapability
Hardware
Runtime
ModelFormat
Quantization
Benchmark
BenchmarkResult
CommunityBenchmark
Tutorial
NewsArticle
Tool
Agent
Review
User
UserHardwareProfile
Watchlist
Alert
ForumCategory
ForumThread
ForumPost
ChangeEvent
Source
```

Important relationships:

``` text
Model
 ├── Versions
 ├── Providers
 ├── Free Offers
 ├── Pricing
 ├── Benchmarks
 ├── Quantizations
 ├── Tutorials
 ├── News
 ├── Reviews
 └── Discussions
```

------------------------------------------------------------------------

# 38. Data Provenance

Every dynamic AI data point should ideally have provenance.

Store:

-   Source URL
-   Source type
-   Date discovered
-   Date verified
-   Verification method
-   Previous value
-   Current value
-   Confidence
-   Reviewer/admin

Source types: - Official provider - Official model card - GitHub -
Documentation - Community submission - Independent benchmark - Automated
discovery

This is extremely important because AI information becomes outdated
quickly.

------------------------------------------------------------------------

# 39. Automated Data Collection

Long term, build ingestion pipelines.

Potential sources: - Provider pricing pages - API documentation - Model
repositories - GitHub releases - Hugging Face metadata - Official
announcements - RSS feeds

Automated ingestion should **not blindly overwrite trusted data**.

Use a pipeline:

``` text
Discovery
   ↓
Candidate change
   ↓
Validation
   ↓
Human/admin verification
   ↓
Database update
   ↓
Change event
   ↓
Alerts
```

For high-confidence structured sources, some updates can eventually be
automated.

------------------------------------------------------------------------

# 40. Data Freshness

Every relevant page should display:

> Last verified: 2 hours ago

Use freshness categories:

-   🟢 Verified \<24h
-   🟡 Verified 1--7 days
-   🟠 Verified 7--30 days
-   🔴 Older than 30 days
-   ⚪ Unknown

The exact thresholds can be adjusted.

------------------------------------------------------------------------

# 41. Admin Dashboard

The admin system should be powerful because data quality is central to
the product.

Admin features: - Model CRUD - Provider CRUD - Pricing management - Free
tier management - Change review - Source management - User submissions -
Benchmark approval - Review moderation - Forum moderation - News
management - Tutorial management - Data freshness dashboard

Important dashboard:

## "Data Needing Attention"

Show: - Expired verification - Missing source - Conflicting
information - New model awaiting review - Price mismatch - Free-tier
change awaiting verification

------------------------------------------------------------------------

# 42. UI / Visual Design Direction

The design should feel like a mixture of:

-   Modern developer tool
-   Financial/data dashboard
-   AI research platform
-   High-quality SaaS application

Avoid: - Generic corporate SaaS appearance - Excessive gradients - "AI
slop" aesthetics - Huge animated blobs - Overuse of glassmorphism -
Excessive neon

The site should feel **technical, modern, fast, and trustworthy**.

## Visual priorities

-   Strong typography
-   Excellent spacing
-   Clear hierarchy
-   Dense but readable data tables
-   Useful filters
-   Responsive cards
-   Subtle status colors
-   Clear badges
-   Excellent dark mode
-   Light mode
-   Mobile support

------------------------------------------------------------------------

# 43. Color / Status System

Use color primarily for meaning.

Green: - Free - Available - Increased quota - Compatible

Yellow: - Limited - Unverified - Expiring - Estimated

Red: - Removed - Reduced quota - Incompatible - Error

Blue/neutral: - Information - Documentation - Provider data

Do not rely on color alone; include text/icons.

------------------------------------------------------------------------

# 44. Dark Mode

Dark mode should be first-class.

The site will likely be heavily used by developers and local AI users.

Use: - High contrast - Comfortable code blocks - Clearly visible
borders - Avoid pure black if possible - Avoid excessively bright text

------------------------------------------------------------------------

# 45. Responsive Design

Desktop: - Full data tables - Side filters - Dense dashboards

Tablet: - Collapsible filters - Horizontal comparison scrolling

Mobile: - Stacked cards - Bottom/slide-out filters - Condensed model
information - Sticky search - Simplified comparisons

Do not simply shrink desktop tables.

------------------------------------------------------------------------

# 46. Accessibility

Implement: - Semantic HTML - Keyboard navigation - Visible focus
states - ARIA where appropriate - Sufficient contrast -
Screen-reader-friendly tables - Reduced motion option - Text
alternatives for status indicators

------------------------------------------------------------------------

# 47. Performance

This site will contain many tables and database records.

Prioritize: - Server-side filtering - Pagination - Search indexing -
Lazy loading - Cached frequently requested data - Optimized images -
Minimal client-side JavaScript where unnecessary - Efficient database
indexes

The homepage should load quickly.

------------------------------------------------------------------------

# 48. SEO Strategy

SEO should be a major consideration because the database naturally
creates useful long-tail pages.

Examples:

``` text
/free-ai
/models/qwen-...
/providers/...
/models/.../pricing
/models/.../requirements
/hardware/rtx-3090
/guides/run-qwen-...
/compare/model-a-vs-model-b
/free-ai/coding
/free-ai/reasoning
```

Each page should have: - Unique title - Meta description - Structured
data where appropriate - Canonical URL - Internal links - Updated date -
Useful actual content

Avoid generating thousands of empty/thin pages.

------------------------------------------------------------------------

# 49. URL Structure

Use clean URLs.

Examples:

``` text
/models/qwen3
/models/qwen3-30b
/providers/google
/providers/openrouter
/free-ai
/free-ai/coding
/free-ai/vision
/offers/provider/model
/compare
/compare/model-a/model-b
/hardware/rtx-3090
/runtimes/llama-cpp
/guides/run-model-locally
/news/model-release
/community/benchmarks
```

------------------------------------------------------------------------

# 50. Monetization --- Long Term

Do not compromise the core trust of the platform.

Potential revenue:

## Sponsored listings

Clearly labeled.

## Affiliate links

For: - Cloud providers - Hardware - Hosting - AI tools

Clearly disclose affiliate relationships.

## Premium alerts

Advanced alerting could become paid.

## Pro analytics

Examples: - Historical pricing - API cost monitoring - Team dashboards -
Advanced comparison

## Provider advertising

Providers can advertise, but editorial/data rankings must remain
independent.

## Enterprise/API access

Sell access to structured AI pricing/model data through an API.

This could eventually be a serious business.

------------------------------------------------------------------------

# 51. Public API

Long term, expose the site's structured data.

Example:

``` text
GET /api/models
GET /api/providers
GET /api/free-offers
GET /api/pricing
GET /api/benchmarks
GET /api/changes
```

Potential customers: - AI developers - Dashboards - Browser extensions -
AI aggregators - Research tools

Rate limits and authentication should be implemented.

------------------------------------------------------------------------

# 52. Browser Extension --- Future

A browser extension could detect AI provider/model pages and show:

> Current free tier\
> Current pricing\
> Community rating\
> Alternatives

For example, when visiting an API pricing page:

> **AI Hub**
>
> This provider currently offers: - X free requests - X free tokens - X
> models
>
> Cheaper alternatives: ...

------------------------------------------------------------------------

# 53. Discord / Telegram Integration

Potential community integrations:

-   New model alerts
-   Free-tier changes
-   Price drops
-   New tutorials
-   Benchmark submissions
-   Community discussions

Could become an acquisition channel.

------------------------------------------------------------------------

# 54. RSS

Provide feeds for: - New models - Free-tier changes - Pricing changes -
News - Tutorials - Local AI releases

This is simple and useful for technical users.

------------------------------------------------------------------------

# 55. Trust and Editorial Policy

Create a public methodology page.

Explain:

-   How free offers are verified
-   How pricing is calculated
-   How rankings work
-   How community benchmarks work
-   How outdated data is handled
-   How sponsored content is labeled
-   How affiliate relationships work

The platform should feel trustworthy.

------------------------------------------------------------------------

# 56. Important Product Distinctions

Do not confuse:

### Model

The underlying AI.

### Provider

The company/service hosting it.

### Offer

A particular access arrangement for a model through a provider.

### Pricing plan

The commercial plan.

### Free tier

The portion of a plan available without payment.

### Runtime

Software used to run a model.

### Quantization

A particular model representation.

These should be separate entities in the database.

------------------------------------------------------------------------

# 57. V1 Scope

Do NOT build the entire vision immediately.

V1 should focus on the site's strongest value proposition.

## V1 features

### Core

-   Homepage
-   Search
-   Free AI directory
-   Model database
-   Provider database
-   Free offer detail pages
-   Model detail pages
-   Basic pricing comparison
-   Free-tier change history
-   Basic news
-   Local AI guides

### Tools

-   Basic VRAM calculator
-   Basic "Can I Run It?" calculator

### Admin

-   Model management
-   Provider management
-   Offer management
-   Pricing management
-   Source management
-   Change management

### Accounts

-   Optional accounts
-   Watchlist

------------------------------------------------------------------------

# 58. V1.5

Add: - User hardware profiles - Alerts - Model comparisons - Provider
comparisons - Local runtime directory - Tool directory - Agent
directory - Community benchmark submissions - Reviews

------------------------------------------------------------------------

# 59. V2

Add: - Forum - Recommendation wizard - Automated data ingestion -
Advanced hardware calculator - Cloud vs local calculator - Personalized
dashboard - Public API - Discord/Telegram alerts - Advanced rankings

------------------------------------------------------------------------

# 60. V3 / Long-Term

Potentially: - Browser extension - Enterprise API - Provider
dashboards - Historical analytics - AI-powered search - AI-generated
comparison summaries - Community reputation system - Hardware
marketplace integrations - Model performance prediction - Automatic
model compatibility analysis

------------------------------------------------------------------------

# 61. AI-Powered Search --- Future

Eventually users should be able to type:

> "I have two 3090s, 64GB RAM, I want a coding model with long context
> and I don't want to spend money."

The platform should query its structured data and respond:

``` text
Based on your hardware and requirements:

1. Model X
   Free cloud: Provider A
   Local: Excellent
   Context: 128K

2. Model Y
   Free cloud: Provider B
   Local: Good
   Context: 256K

3. Model Z
   Local only
   Requires ~42GB VRAM/RAM
```

This is much more useful than a generic chatbot because the AI assistant
is grounded in the site's structured data.

------------------------------------------------------------------------

# 62. Notifications Architecture

Create a generic event system.

Example:

``` text
ChangeEvent
    ↓
Event Type
    ↓
Affected Model/Provider
    ↓
Matching Watchlists
    ↓
Notification Queue
    ↓
Email / Browser / Discord / Telegram
```

This should be designed into the backend early even if only email alerts
are implemented in V1.

------------------------------------------------------------------------

# 63. Security

Important because later versions may involve: - User accounts - API
keys - Agent tools - Community content

Implement: - Secure authentication - Password hashing if passwords are
supported - Rate limiting - CSRF protection - Input validation - SQL
injection protection - XSS protection - Content sanitization - Abuse
prevention - Audit logs

Never store provider API keys unless absolutely necessary.

If user API keys are ever supported, treat them as highly sensitive
credentials.

------------------------------------------------------------------------

# 64. Moderation

Community content requires: - Report system - Spam detection - Rate
limiting - Moderator roles - Bans - Content deletion - Audit trail

Potential reputation: - New user - Member - Contributor - Trusted
contributor - Moderator

Benchmark submissions should have a separate trust score.

------------------------------------------------------------------------

# 65. Data Quality Challenges

The development team must explicitly account for:

1.  Providers changing limits without notice.
2.  Pricing pages being difficult to parse.
3.  Regional differences.
4.  Different definitions of "request."
5.  Token limits differing from request limits.
6.  Promotional offers expiring.
7.  Model aliases changing.
8.  Third-party aggregators having different quotas.
9.  Free web access not necessarily meaning free API access.
10. Benchmarks being measured under different conditions.

The UI should never hide uncertainty.

------------------------------------------------------------------------

# 66. Important Terminology

Use precise labels.

Bad:

> "Unlimited free AI"

Better:

> "No published hard quota; rate limits apply."

Bad:

> "Runs on 24GB VRAM"

Better:

> "Estimated to fit in 24GB VRAM at Q4 with specified settings."

Bad:

> "Best model"

Better:

> "Top-ranked for coding based on current benchmark/price methodology."

------------------------------------------------------------------------

# 67. Example User Journey

## User A --- Wants Free Coding AI

1.  Lands on homepage.
2.  Clicks "Free AI."
3.  Filters:
    -   Coding
    -   API
    -   Free
4.  Sees available models.
5.  Sorts by context.
6.  Opens a model.
7.  Sees providers.
8.  Chooses a free provider.
9.  Reads setup guide.
10. Adds model to watchlist.

------------------------------------------------------------------------

# 68. Example User Journey --- Local AI

1.  User opens "Can I Run It?"
2.  Selects GPU.
3.  Selects RAM.
4.  Searches model.
5.  Chooses quantization.
6.  Gets compatibility result.
7.  Clicks runtime.
8.  Opens installation tutorial.
9.  Runs model.
10. Submits benchmark.

------------------------------------------------------------------------

# 69. Example User Journey --- Cost Optimization

1.  User enters monthly usage.
2.  Site calculates costs.
3.  Free tiers are included.
4.  Results ranked by effective cost.
5.  User sees:
    -   Free option
    -   Cheapest paid option
    -   Best quality/value option
6.  User subscribes to price alerts.

------------------------------------------------------------------------

# 70. Example User Journey --- Research

1.  User searches model.
2.  Opens model page.
3.  Reads capabilities.
4.  Compares providers.
5.  Reads benchmarks.
6.  Reads community reviews.
7.  Checks pricing.
8.  Saves model.

------------------------------------------------------------------------

# 71. Example Data Object --- Free Offer

Conceptual structure:

``` json
{
  "model": "Example Model",
  "provider": "Example Provider",
  "access": "API",
  "freeTier": {
    "requestsPerMinute": 20,
    "requestsPerDay": 1500,
    "inputTokensPerMonth": null,
    "outputTokensPerMonth": null
  },
  "capabilities": {
    "vision": true,
    "toolCalling": true,
    "structuredOutput": true
  },
  "requiresPaymentMethod": false,
  "lastVerified": "2026-08-30",
  "confidence": "verified"
}
```

This is illustrative only; actual schema should be normalized.

------------------------------------------------------------------------

# 72. Suggested Technical Architecture

The exact stack can be selected by the implementing AI/development team,
but the architecture should support:

### Frontend

Modern component-based framework.

Requirements: - SSR/SEO support - Responsive design - Accessible UI -
Excellent tables/filtering - Charts - Dark mode

### Backend

API-driven architecture.

Requirements: - Authentication - Structured database - Background jobs -
Caching - Search - Admin tools

### Database

Relational database strongly recommended.

Potential: - PostgreSQL

### Search

Potential: - PostgreSQL full text for V1 - Dedicated search engine later
if needed

### Background jobs

Needed for: - Data verification - Change detection - Alerts - RSS
ingestion - Benchmark processing

### Storage

Object storage for: - Images - Article media - User uploads where
appropriate

------------------------------------------------------------------------

# 73. Suggested Frontend Components

Reusable components should include:

-   ModelCard
-   ProviderCard
-   FreeOfferCard
-   PricingTable
-   ComparisonTable
-   FilterPanel
-   SearchBar
-   StatusBadge
-   FreshnessBadge
-   VerificationBadge
-   BenchmarkChart
-   HardwareCard
-   CompatibilityResult
-   TokenCostCalculator
-   VRAMCalculator
-   ChangeTimeline
-   NewsCard
-   TutorialCard
-   ReviewCard
-   CommunityPostCard
-   WatchButton
-   AlertButton

------------------------------------------------------------------------

# 74. Dashboard Components

Potential reusable data visualizations:

-   Free offer count
-   Price trend
-   Free-tier history
-   Benchmark comparison
-   Context comparison
-   VRAM requirements
-   Model popularity
-   Provider distribution

Charts should be informative rather than decorative.

------------------------------------------------------------------------

# 75. Mobile UX Priority

The mobile experience should still support the site's main job.

Mobile users should be able to: - Search - Filter free models - View
offer limits - Compare models - Read guides - Save/watch models

Large comparison tables can become horizontally scrollable cards.

------------------------------------------------------------------------

# 76. Empty States

Design useful empty states.

Example:

> No free coding models match your filters.

Then offer:

-   Relax one filter
-   Show cheapest options
-   Show recently expired free offers

------------------------------------------------------------------------

# 77. Error States

If provider data cannot be verified:

> **Verification unavailable**
>
> The provider's pricing page could not currently be checked. Last
> verified 3 days ago.

Do not silently display stale data as current.

------------------------------------------------------------------------

# 78. Freshness and Change UI

Every dynamic record should make its freshness obvious.

Example:

> Free: 1,500 requests/day\
> 🟢 Verified 3 hours ago

If changed:

> ↓ Reduced from 3,000/day on Aug 28

This is one of the site's core visual signatures.

------------------------------------------------------------------------

# 79. Monetization Must Not Corrupt Rankings

Sponsored results must be visually and semantically separate.

Never allow: - Payment to alter benchmark scores - Payment to alter
factual pricing - Paid placement disguised as ranking - Sponsored claims
presented as independent analysis

Trust is more valuable than short-term revenue.

------------------------------------------------------------------------

# 80. Potential Brand Positioning

Possible positioning concepts:

### "AI intelligence for AI users."

### "Find it. Compare it. Run it."

### "Your map of the AI ecosystem."

### "Know what AI you can actually use."

The exact brand/name can be decided later.

------------------------------------------------------------------------

# 81. Potential Site Personality

Tone: - Technical - Direct - Curious - Practical - Slightly
enthusiast-oriented

Avoid: - Corporate buzzwords - Excessive hype - Fake certainty -
Marketing fluff

The site should feel like it was made by people who actually run models.

------------------------------------------------------------------------

# 82. What Makes This Product Different

The strongest differentiators are:

### 1. Free-tier tracking

Not merely listing free APIs, but tracking changes.

### 2. Model/provider relationship

A model can be compared across many providers.

### 3. Local hardware intelligence

Users can determine whether they can run a model.

### 4. Price + performance + availability

Most sites isolate these.

### 5. Practical tutorials

The user can go from discovery to actual deployment.

### 6. Community benchmarks

Real hardware results complement synthetic benchmarks.

### 7. Alerts

The site stays useful after the user's first visit.

### 8. Structured data

The site can eventually become an API/data platform.

------------------------------------------------------------------------

# 83. Anti-Goals

Do NOT turn the site into:

-   A generic AI news site
-   A generic chatbot
-   A generic AI tools directory with thousands of low-quality listings
-   A spammy SEO site
-   A social network before there is a community
-   A marketplace dominated by paid listings
-   A benchmark site with no practical context

The product should remain centered around **AI discovery, comparison,
deployment, and practical usage**.

------------------------------------------------------------------------

# 84. Development Priority

Build in this order:

## Phase 1 --- Foundation

1.  Project architecture
2.  Database
3.  Design system
4.  Authentication foundation
5.  Admin foundation
6.  Search foundation

## Phase 2 --- Core Database

7.  Providers
8.  Models
9.  Model versions
10. Free offers
11. Pricing
12. Sources
13. Verification
14. Change events

## Phase 3 --- User Experience

15. Homepage
16. Free AI directory
17. Model pages
18. Provider pages
19. Search
20. Filtering
21. Comparison

## Phase 4 --- Local AI

22. Hardware database
23. Runtime database
24. VRAM calculator
25. Can-I-run-it tool
26. Local guides

## Phase 5 --- Content

27. News
28. Tutorials
29. Model wiki
30. Glossary

## Phase 6 --- Community

31. Accounts
32. Watchlists
33. Alerts
34. Reviews
35. Benchmarks
36. Forum

## Phase 7 --- Automation

37. Data ingestion
38. Change detection
39. Automated verification
40. Notification engine

## Phase 8 --- Advanced

41. Recommendation wizard
42. Cloud/local calculator
43. Public API
44. Browser extension
45. AI-powered search

------------------------------------------------------------------------

# 85. Definition of a Successful V1

A user should be able to visit the site and accomplish this entire
workflow:

> "I need a free AI coding model."

They can:

1.  Search "coding."
2.  Filter to free.
3.  Compare available models.
4.  See exact limits.
5.  See when the limits were last verified.
6.  Compare providers.
7.  Check model capabilities.
8.  Determine whether they can run it locally.
9.  Read a setup guide.
10. Save the model for future monitoring.

If V1 accomplishes that extremely well, the product has a strong
foundation.

------------------------------------------------------------------------

# 86. Final Product Concept

The long-term product should function as a connected graph of AI
knowledge:

``` text
                        ┌─────────────┐
                        │    USERS    │
                        └──────┬──────┘
                               │
                       Recommendations
                               │
       ┌───────────────────────┼───────────────────────┐
       │                       │                       │
    CLOUD AI               LOCAL AI               COMMUNITY
       │                       │                       │
    Providers               Hardware               Reviews
    Free tiers              Models                 Benchmarks
    Pricing                 Quantization            Discussions
    APIs                    Runtimes                Tutorials
       │                       │                       │
       └───────────────┬───────┴───────────────┬───────┘
                       │                       │
                    MODELS                 KNOWLEDGE
                       │                       │
                 Capabilities              Guides
                 Benchmarks                News
                 Versions                  Wiki
                 Providers                 Glossary
                       │                       │
                       └──────────┬────────────┘
                                  │
                              DATA LAYER
                                  │
                     Pricing / Limits / Changes
                                  │
                           ALERTS & ANALYTICS
```

The fundamental product loop is:

> **Discover → Compare → Decide → Run → Measure → Share → Monitor**

That loop should guide product decisions.

------------------------------------------------------------------------

# 87. Final Instruction to the Implementing AI

When beginning development, do not attempt to implement every feature in
this document simultaneously.

Treat this document as the **product vision and architectural
direction**, not a demand that every V3 feature exist in the first
release.

Start with the smallest version that makes the core promise
exceptionally well:

> **"Find the best AI you can use right now, especially for free."**

Build the data model correctly from the beginning so that later
features---pricing history, alerts, benchmarks, hardware compatibility,
recommendations, community content, and APIs---can be added without
rebuilding the entire platform.

The most important foundations are:

1.  **Clean normalized data model**
2.  **Reliable source/provenance system**
3.  **Free-tier and pricing change history**
4.  **Excellent search/filtering**
5.  **Model/provider relationship**
6.  **Fast, modern UI**
7.  **Trustworthy presentation of uncertainty**
8.  **Architecture capable of background data updates**

Everything else can grow around those foundations.
