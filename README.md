# Homingo Tutor — A Socratic AI Tutor for Every Learner (Source-Proof with Olostep)

> **Hackathon Track:** *"A tutor for every learner. An AI tutor can find exactly where a learner is stuck, explain it in their language and at their level, and keep going until they understand. We want learning apps that prove people actually learned, not apps that only keep them busy."*
>
> **🏆 Olostep Bounty Entry:** Every lesson and retest question is grounded in live web sources (official NCERT curriculum, syllabus docs) via Olostep's web data APIs. Fully traceable, citation-backed, and verified.

---

## 🚀 Overview

**Homingo Tutor** is a production-grade, Socratic mathematics tutoring web application built for **CBSE Class 10 students**. Rather than keeping students passively clicking through flashcards or dumping answers, Homingo Tutor implements an honest, closed-loop pedagogical learning cycle grounded in live, verified web data:

$$\text{SOURCE INTAKE (Olostep)} \longrightarrow \text{DIAGNOSE} \longrightarrow \text{TEACH (Grounded Socratic)} \longrightarrow \text{RETEST (Source-Linked)} \longrightarrow \text{PROVE}$$

1. **SOURCE INTAKE & COURSE BUILDER (Olostep):** Learner enters any topic or URL (NCERT textbook chapter, syllabus page). Olostep **Scrapes** clean markdown or **Searches** live web curriculum, while **Maps** discovers multi-page units.
2. **DIAGNOSE:** Evaluates foundational understanding through adaptive multiple-choice questions. Dissects every incorrect choice into an exact **misconception code** (e.g., *discriminant sign inversion*, *confusing zeroes with linear factors*, *Euclidean remainder bounds*).
3. **TEACH (Grounded Hinglish Tutor):** Targets the student's weakest concept with a 4-level Socratic hint ladder in **English**, **Hindi (Devanagari)**, or **Hinglish (Roman Hindi)** with KaTeX math. Explanations stay strictly within scraped curriculum passages, audited with a **"Verified against N live sources" badge**.
4. **RETEST (Source-Linked):** Generates fresh variant questions with deterministic SHA-256 canonical hashing. When a student answers incorrectly, Homingo immediately surfaces the **exact supporting textbook passage** and a **"Read the source"** link.
5. **PROVE:** Generates an honest **Proof of Learning Report** with pre- vs post-mastery radar metrics, resolved misconceptions, hints used, learning gain percentage ($+X\%$), a shareable public link, and a downloadable PDF.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client["Client (Next.js 15 App Router / React 19)"]
        UI["Voice & Socratic Chat UI"]
        Badge["Verified Badge (Expandable Audit)"]
        LivePanel["Olostep Live Activity Drawer (Telemetry)"]
        RetestUI["Retest Screen with Source Proof Passages"]
    end

    subgraph OlostepServices["Olostep Web Data Layer (lib/olostep)"]
        Intake["/api/olostep/intake (Scrapes / Searches)"]
        Course["/api/olostep/course-builder (Maps / Crawl)"]
        Verify["/api/olostep/verify (Answers Claim Audit)"]
        Freshness["/api/olostep/freshness (Schedules / Content Hash)"]
        Telemetry["/api/olostep/live-events (Real-time Latency & Status)"]
        SSRF["SSRF Guard & In-Memory SHA-256 Cache"]
    end

    subgraph ExternalWeb["Live Web Sources"]
        NCERT["NCERT Official Textbooks"]
        CBSE["CBSE Board Curriculum"]
        LiveAPI["Olostep API (api.olostep.com/v1)"]
    end

    subgraph LLMEngine["Pedagogical LLM & Proof Engine"]
        Groq["Groq Cloud (Fast Socratic Hinglish Chat)"]
        Gemini["Google Gemini 2.5/3.5 (Multimodal Vision)"]
        MathVerifier["mathjs Symbolic Verifier"]
    end

    subgraph Database["Persistence & State"]
        Supabase["Supabase PostgreSQL (RLS, Guest Auth)"]
        KeepAlive["Cron Keep-Alive (/api/cron/keep-alive)"]
    end

    %% Data Flow
    UI -->|"Enter Topic / URL"| Intake
    Intake --> SSRF --> LiveAPI --> NCERT & CBSE
    LiveAPI -->|"Clean Markdown Chunks"| SSRF --> Intake
    Intake -->|"Grounded Chunks"| UI

    UI -->|"Chat Message + Source Context"| Groq
    Groq -->|"Socratic Hint Ladder"| UI
    UI -->|"Trigger Verification"| Verify --> LiveAPI

    RetestUI -->|"Wrong Answer"| RetestEngine["/api/retest/answer"]
    RetestEngine -->|"Supporting Passage + Source Link"| RetestUI

    LiveAPI -.->|"Telemetry Events"| Telemetry -.->|"SSE / Polling"| LivePanel
    Freshness -->|"Weekly Rescrape"| LiveAPI
```

---

## 🌟 Olostep Source-Proof Tutor (Hackathon Bounty Entry)

Homingo Tutor deeply integrates Olostep across the entire learning workflow to eliminate AI hallucinations and give students verifiable proof:

### 1. Olostep Primitives Implemented
- **Scrapes (`POST /v1/scrapes`):** Scrapes arbitrary curriculum URLs and NCERT PDF chapters into clean, LLM-ready markdown.
- **Searches (`POST /v1/searches`):** When given a plain topic (e.g. *"Quadratic Equations Nature of Roots"*), searches the live web for authoritative curriculum sources and returns top scraped links.
- **Maps (`POST /v1/maps`):** Maps school or textbook domains to discover chapters and subpages, assembling multi-page courses.
- **Answers (`POST /v1/answers`):** Grounded Q&A with live web citations, utilized during claim auditing and fact-checking.
- **Schedules (`POST /v1/schedules`):** Automated weekly recurring schedules (`every week on Monday at 9am`) that monitor syllabus URLs for changes.
- **Telemetry Event Log:** Sliding event buffer tracking every Olostep call with endpoint name, input, HTTP latency, status (`SUCCESS`, `CACHED`, `RATE_LIMITED`, `ERROR`), and source citations.

### 2. Deep Features
- **Grounded Hinglish Tutor:** The Socratic tutor is supplied with scraped text chunks and bound by strict prompt directives to only teach from verified sources, citing chapter and section numbers.
- **Source-Proof Retest:** Every retest question references its source URL. On an incorrect response, the student is not just told "wrong"—they are shown the **exact supporting passage** from the textbook and a direct link to review the primary source.
- **Verified Badge:** An interactive badge displaying *"Verified against N live sources"*. Clicking expands a breakdown of verified mathematical claims with confidence scores and source URLs.
- **Olostep Live Activity Drawer:** A collapsible HUD pinned at the bottom-right of the screen showcasing live Olostep API activity, endpoint latency in milliseconds, credits consumed, and verifiable source URLs.
- **SSRF Protection & Resilient Caching:** All user-provided URLs undergo strict SSRF sanitization (blocking private subnets, localhost, and cloud metadata IPs). In-memory SHA-256 caching and pre-cached offline fixtures ensure zero-latency demos even under adverse network conditions.

---

## 🔑 Environment Variables

| Variable | Description | Required? | Fallback Behavior |
| :--- | :--- | :---: | :--- |
| `OLOSTEP_API_KEY` | Olostep Web Data API Key (use code `HMNG5KL` for 5k free credits) | **Yes** | Built-in offline pre-cached NCERT fixtures (`SEED_DEMO_SOURCES`) |
| `GROQ_API_KEY` | Groq Cloud API key for ultra-fast Hinglish inference | Optional | Sub-second Llama/GPT generation; falls back to Gemini |
| `GEMINI_API_KEY` | Google AI Studio API key | **Yes** | Multi-model fallback (`gemini-2.5-flash` $\rightarrow$ `gemini-flash-lite-latest` $\rightarrow$ verified offline bank) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project endpoint | **Yes** | Project database & auth gateway |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anon key | **Yes** | Client-side read access respecting RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret admin key | **Yes** | Server-side verified writes & migrations |
| `DATABASE_URL` | PostgreSQL connection string | Optional | Used for direct CLI `pg` pooler migrations |
| `CRON_SECRET` | Secret bearer token for `/api/cron/keep-alive` | Optional | Authorizes automated Supabase keep-alive cron job |
| `NEXT_PUBLIC_APP_URL` | Base application URL | Optional | Defaults to `http://localhost:3000` |

---

## 🧪 Rigorous Verification & Tests

Every external service, Olostep API route, and math proof is covered by automated tests:

```bash
# 1. Olostep Connectivity & Scraping Verification Script
npm run check-olostep

# 2. Olostep Integration Tests (Intake, Course Builder, Verify Badge, Freshness, Telemetry)
npx vitest run tests/olostep-integration.test.ts

# 3. Unit Tests (Symbolic math validation, question deduplication, rate limits, Olostep client)
npx vitest run tests/olostep-client.test.ts

# 4. Full Test Suite (All 8 test files, 36 tests)
npm test

# 5. Production Next.js Build
npm run build
```

---

## 🎬 45-Second Demo Script

> **Hook (0:00 - 0:08):**
> *"AI tutors make things up. Homingo shows its proof."*
>
> **The Problem (0:08 - 0:15):**
> *"Most AI tutors hallucinate math formulas, use made-up examples, and keep students busy without proving they learned."*
>
> **Source-Grounded Intake with Olostep (0:15 - 0:25):**
> *"Watch this: I paste an official CBSE NCERT chapter URL. Behind the scenes, Olostep scrapes and maps the curriculum in real time. Notice our Olostep Live Panel tracking every endpoint call and latency in milliseconds."*
>
> **Socratic Hinglish & Retest Proof (0:25 - 0:38):**
> *"Our tutor explains the discriminant in natural Hinglish, backed by our 'Verified against live sources' badge. When I answer a retest question incorrectly, Homingo doesn't just guess why—it pulls up the exact supporting passage directly from Chapter 4 with a one-click source link."*
>
> **The Proof (0:38 - 0:45):**
> *"No hallucinations. Full curriculum traceability. That’s Homingo Tutor, powered by Olostep."*

---

## 📣 Social Launch Copy

### 🐦 X (Twitter) Post
```
AI tutors make things up. @Olostep shows the proof. 🔍📐

Introducing Homingo Tutor: a Socratic Hinglish AI tutor for CBSE students where every lesson & retest question is grounded in live web curriculum via @Olostep!

✅ Live NCERT URL Scraping & Search
✅ "Verified against live sources" badge
✅ Retest error proof with exact textbook citations
✅ Real-time Olostep telemetry HUD

Check out the demo & codebase: https://github.com/your-username/homingo-tutor
#AI #EdTech #BuildInPublic #Olostep #Hackathon
```

### 💼 LinkedIn Post
```
Most AI tutoring apps have a trust problem: they hallucinate steps, quote nonexistent textbook sections, and focus on engagement rather than proof of learning.

For the Homingo Hack Days (Track C3: A tutor for every learner), we built Homingo Tutor — an AI math tutor that proves its work.

Today, we're proud to unveil our deep integration with @Olostep, grounding our entire pedagogical loop in verifiable live web data:

1️⃣ Live Source Intake: Students input any topic or NCERT textbook URL. Olostep Scrapes and Maps clean, structured markdown in seconds.
2️⃣ Grounded Socratic Tutoring: Explanations are strictly bound to curriculum chunks in natural Hinglish, accompanied by an interactive "Verified against N live sources" badge.
3️⃣ Source-Linked Retests: When a student makes a mistake, Homingo immediately cites the exact supporting passage from the textbook with a direct link.
4️⃣ Real-Time Telemetry: An embedded live activity drawer displays every Olostep API call, status, and latency.

Huge thanks to @Olostep for providing the high-speed web data backbone for trusted AI learning!

#ArtificialIntelligence #EdTech #Education #GenerativeAI #Olostep #WebScraping #NextJS
```

---

## 📱 Mobile-First UI & Features

- **Instant Demo Mode:** One-click instant onboarding on the homepage pre-loads a real learner state for fast live judging.
- **Multilingual Socratic Chat:** Speaks and reads in Indian English, शुद्ध हिन्दी (Devanagari), and conversational Hinglish.
- **Voice Mode:** Browser Speech-to-Text (`en-IN`, `hi-IN`) with visual waveform animation and audio playback.
- **Photo Solve:** Camera snapshot or upload audits handwritten math step-by-step and highlights the exact mistake line.
- **Spaced Review Queue:** Automatically schedules 1, 3, and 7-day retention reviews for weak concepts.
- **Verified PDF Report:** Downloadable proof certificate with before-and-after scores and signed verification token.
