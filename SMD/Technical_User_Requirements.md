# Technical User Requirements & Discovery Questions — Social Media Dashboard (SMD)

## 1. Current PC Configuration & Already Installed Tools
Based on an inspection of your current machine:
- **OS:** Microsoft Windows 11 Home Single Language
- **CPU:** Intel(R) Core(TM) i3-1005G1 CPU @ 1.20GHz
- **RAM:** 3.7 GB *(Important constraint: running Docker, n8n, a Next.js/React dev server, and local video rendering simultaneously on 3.7 GB RAM will be tight—we should keep local services lightweight or offload heavy video rendering/n8n to cloud/VPS if needed).*
- **Already Installed:**
  - **Node.js:** `v26.15.1` & **npm:** `11.21.3`
  - **Python:** `3.15.1`
  - **Git:** `2.56.1.windows.1`
  - **Docker:** `29.9.2`
  - **FFmpeg:** Installed
  - **n8n:** Installed

---

## 2. What Needs to Be Installed / Configured
- **Database:** PostgreSQL (e.g., Supabase, Neon, or local Postgres) or SQLite for storing users, linked accounts, goals, story/video approval states, and rejection feedback memory.
- **Frontend Framework:** Next.js (React) + Tailwind CSS (ideal for **AWS Amplify** deployment and building the cinematic marketing homepage + dashboard).
- **n8n Workflow Setup:** Configure n8n webhooks, credentials, and the **Dashboard Workflow** viewer (embedding n8n's workflow/execution view or building a custom n8n API-backed visualizer).
- **Video Assembly Pipeline:** FFmpeg (already installed) + a programmatic video/animation layer (e.g., Remotion, HyperFrames, or Python MoviePy/FFmpeg scripts) for 9:16 and 16:9 rendering.

---

## 3. What We Need From You (Accounts, API Keys & Decisions)
To build and run this end-to-end, we will need:
1. **LLM API Key:** Gemini API (or OpenAI/Anthropic) for trend analysis, story ideation, scriptwriting (Hook, Body, Suspense, CTA), and learning from rejections.
2. **Voiceover (TTS) Choice:**
   - *Free/Local/Built-in:* Edge-TTS (Python) or Google Cloud TTS / Gemini audio.
   - *Premium:* ElevenLabs API key (best quality for natural voiceovers).
3. **Video/Visual Generation Source:**
   - Stock footage/images (Pexels/Pixabay API — free) + FFmpeg/Remotion animations, **or**
   - AI video generation API (e.g., Runway, Kling, HeyGen, or Gemini/Veo).
4. **Social Platform Developer Apps & OAuth Credentials:**
   - **Meta Developer App:** For Instagram Graph API & Facebook Pages/Insights API (requires Business/Creator accounts).
   - **Google Cloud Project:** For YouTube Data API v3 & YouTube Analytics API.
5. **Messaging Approval Channels:**
   - **WhatsApp:** Meta WhatsApp Business Cloud API (or Twilio) credentials.
   - **Telegram:** Telegram Bot Token (free via `@BotFather`).
6. **Hosting / Deployment:** AWS Amplify account (your first preference for frontend) + a VPS or cloud host for n8n (if n8n is not running locally).

---

## 4. Finalized Technical Decisions
Based on your answers, the architecture is locked in as follows:

1. **Multi-User SaaS with Admin Approval:**
   - Anyone can sign up with an ID and password.
   - New accounts remain in a **Pending Approval** state until an **Admin** approves them.
   - Once approved, the user can connect their own Instagram, YouTube, and Facebook accounts and run all workflows.
2. **n8n Hosting & Embedded Workflow View:**
   - **n8n** will run **locally** during development.
   - The dashboard's **Workflow** section will feature an **embedded n8n view** directly inside the app (no external n8n tab required).
3. **Video Styles & Voiceover:**
   - The Content Creation workflow will support **faceless narrated videos**, **motion graphics**, and **AI avatars**, selected dynamically based on the script's requirements.
   - **Voiceover:** Use **Gemini voices** (preferred free option).
4. **Social APIs & Setup Guides:**
   - You do not currently have a Meta Developer account or Google Cloud Project.
   - We will include **step-by-step setup guides** to help you register and obtain official **Meta (Instagram & Facebook)** and **Google (YouTube)** API credentials.
5. **Mobile Approvals:**
   - **Phase 1:** Start with **Telegram** bot approvals (instant and free).
   - **Phase 2:** Add **WhatsApp** approvals once Meta Business verification is completed.
