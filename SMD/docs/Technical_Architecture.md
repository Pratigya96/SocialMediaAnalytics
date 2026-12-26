# Technical Architecture — Social Media Dashboard (SMD)

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Layer 1: Frontend (Next.js — AWS Amplify / Local)"]
        HP["Marketing Homepage"]
        AUTH["Auth & Admin Approval Gate"]
        DASH["User Dashboard & Analytics"]
        WF["Embedded n8n Workflow Viewer"]
    end

    subgraph AppData["Layer 2: Application & Data Layer"]
        API["Next.js API Routes / Webhooks"]
        DB[("PostgreSQL Database")]
    end

    subgraph N8N["Layer 3: n8n Orchestration (Local Dev)"]
        ORCH["Orchestrator Workflow"]
        TREND["Trend Discovery Workflow"]
        ACCT["Account Analysis Workflow"]
        CREATE["Content Creation Workflow"]
        PUB["Publishing & Measurement Workflow"]
        TG["Telegram Approval Workflow"]
    end

    subgraph MediaAI["Layer 4: AI & Media Engine"]
        GEM["Gemini API (Scripts + Voiceover)"]
        FF["FFmpeg / Video Assembly (9:16 & 16:9)"]
    end

    subgraph External["Layer 5: External Platforms"]
        META["Meta Graph API (IG & FB)"]
        YT["YouTube Data & Analytics API"]
        TELE["Telegram Bot API"]
    end

    Client <-->|HTTPS / JSON| API
    WF <-->|Embedded UI| N8N
    API <-->|SQL / Prisma| DB
    API -->|Trigger Webhooks| ORCH
    N8N -->|Callback Webhooks| API

    ORCH --> TREND
    ORCH --> ACCT
    ORCH --> CREATE
    ORCH --> PUB
    ORCH --> TG

    TREND <--> META
    TREND <--> YT
    ACCT <--> META
    ACCT <--> YT
    CREATE --> GEM --> FF
    PUB <--> META
    PUB <--> YT
    TG <--> TELE
```

### Visual Overview (Plain-Text Diagram)
```text
+-----------------------------------------------------------------------+
|  LAYER 1: FRONTEND (Next.js — AWS Amplify / Local)                    |
|  [Marketing Homepage]  [Auth + Admin Gate]  [Dashboard]  [n8n Iframe] |
+-----------------------------------+-----------------------------------+
                                    | HTTPS / JSON
                                    v
+-----------------------------------------------------------------------+
|  LAYER 2: APPLICATION & DATA                                          |
|  [Next.js API Routes / Webhooks] <---> [(PostgreSQL Database)]        |
+-----------------------------------+-----------------------------------+
                                    | HTTP Webhooks (Trigger & Callback)
                                    v
+-----------------------------------------------------------------------+
|  LAYER 3: n8n ORCHESTRATION (Local Dev — http://localhost:5678)       |
|                        [Orchestrator Workflow]                        |
|      +------------+------------+------------+------------+            |
|      v            v            v            v            v            |
|  [Trends]   [Account]    [Creation]   [Publishing]  [Telegram]        |
+------+------------+------------+------------+------------+------------+
       |            |            |            |            |
       v            v            v            v            v
+-------------------------+ +----------------+ +------------------------+
| LAYER 5: SOCIAL APIs    | | LAYER 4: MEDIA | | LAYER 5: MESSAGING     |
| Meta (IG/FB) & YouTube  | | Gemini + FFmpeg| | Telegram Bot API       |
+-------------------------+ +----------------+ +------------------------+
```

---

## 2. Layer-by-Layer Data Communication

### Layer 1: Presentation & Auth Layer (`SMD/frontend/`)
- **Technology:** Next.js (App Router) + Tailwind CSS.
- **Public Route:** Cinematic Marketing Homepage.
- **Auth & Admin Gate:**
  - Users sign up with User ID and password (`POST /api/auth/register`), creating a record with `status: PENDING`.
  - Admin approves users (`PATCH /api/admin/users/:id/approve`), unlocking access to social account linking and the dashboard.
- **Dashboard:** Communicates with Next.js API routes via JSON over HTTPS.
- **Embedded n8n View:** The **Workflow** tab embeds the local n8n UI (`http://localhost:5678`) via an authenticated `iframe` / reverse-proxy so workflows can be visualized and debugged without leaving the dashboard.

### Layer 2: Application & Data Layer (Next.js API + PostgreSQL)
- **Role:** Single source of truth for user state, OAuth tokens, goals, approvals, and analytics.
- **Key Data Entities:**
  - `Users` (`id`, `username`, `passwordHash`, `role`, `status: PENDING|APPROVED|REJECTED`)
  - `SocialConnections` (`userId`, `platform: IG|YT|FB`, `accessToken`, `refreshToken`, `accountMeta`)
  - `Goals` (`userId`, `targetViews`, `timeframeDays`, `status`)
  - `Stories` (`goalId`, `topic`, `summary`, `scriptJson`, `status: PENDING|APPROVED|REJECTED`, `rejectionReason`)
  - `Videos` (`storyId`, `aspectRatio: 9:16|16:9`, `filePath`, `status: PENDING|APPROVED|REJECTED`, `rejectionFeedback`)
  - `AnalyticsSnapshots` (`videoId`, `views`, `reach`, `likes`, `skip10sPct`, `skip20sPct`, `demographicsJson`, `unmetSearchesJson`)

### Layer 3: n8n Orchestration Layer (`SMD/n8n-workflows/`)
All agent logic runs in **n8n** (no LangGraph). Communication between Next.js and n8n uses **HTTP Webhooks**:
1. **Trigger (Frontend → n8n):** User sets a Goal in the dashboard → Next.js sends `POST http://localhost:5678/webhook/orchestrator` with `{ userId, goalId, targetViews, linkedAccounts }`.
2. **Orchestrator Workflow:** Coordinates sub-workflows sequentially/in parallel:
   - Calls **Trend Discovery** (fetches Top 5 trends per platform).
   - Calls **Account Analysis** (fetches top-performing videos & engagement drivers: hook, suspense, CTA).
   - Selects **3 story topics**, queries `Stories` rejection history from the DB so rejected ideas are never repeated, and drafts scripts.
3. **Callback (n8n → Frontend):** n8n sends drafted stories to `POST /api/webhooks/n8n/stories` → stored as `PENDING` in PostgreSQL and pushed to **Telegram**.

### Layer 4: AI & Media Engine (`SMD/scripts/`, `SMD/media/`, `SMD/assets/`)
Triggered only after a Story is `APPROVED`:
1. **Script & Voiceover:** n8n calls **Gemini API** to finalize the frame-by-frame script (Hook, Body, Suspense, CTA) and generate **Gemini Voiceover** audio saved to `SMD/media/voiceovers/`.
2. **Video Assembly:** n8n invokes `SMD/scripts/` (FFmpeg + templates from `SMD/assets/`) to render:
   - **9:16** for Instagram
   - **16:9** for YouTube and Facebook
   - Outputs saved to `SMD/media/rendered/` and registered via `POST /api/webhooks/n8n/video-ready`.

### Layer 5: External Platforms & Mobile Approvals
- **Telegram Approval Loop:**
  - n8n sends story summaries and rendered video previews to the user's Telegram chat with inline **Approve / Reject** buttons.
  - User clicks Approve/Reject (with optional reason) → Telegram webhook triggers n8n → n8n updates PostgreSQL via Next.js API.
- **Publishing & Measurement:**
  - Only `APPROVED` videos are published by the **Publishing Workflow** to Instagram, YouTube, and Facebook.
  - Scheduled n8n cron jobs poll Meta Graph API & YouTube Analytics API for reach, views, 10s/20s skip rates, demographics, and unmet searches, feeding insights back into the **Orchestrator** for the next round.
