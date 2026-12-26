# Product Requirements Document (PRD): Social Media Dashboard (SMD)

## 1. Overview & Vision
**Product Name:** Social Media Dashboard (SMD) / Social Media Analytics  
**Vision:** A goal-driven, multi-agent web platform that discovers social trends, analyzes linked account performance, generates short-form and long-form videos, enforces human-in-the-loop approvals (web and messaging), publishes approved content, and continuously refines future content against user-defined goals.

---

## 2. Website & Account Setup
### 2.1 Marketing Homepage
- **Cinematic Marketing Homepage:** A full website (not just a standalone dashboard) featuring a cinematic landing page that showcases the platform's end-to-end capabilities (trend discovery, AI video creation, approval workflows, and analytics).
- **Branding:** Initially referred to as *Social Media Dashboard* and positioned as *Social Media Analytics*.

### 2.2 Authentication & Social Connections
- **User Authentication:** Sign in with User ID and password.
- **Core Platform Connections:** Users can connect and manage their own accounts for:
  - **Instagram**
  - **YouTube**
  - **Facebook**
- **Secondary / Optional Connection:**
  - **LinkedIn** (noted as a possible future/optional connection, not a core platform).

---

## 3. Goal-Driven Multi-Agent Orchestration (n8n Backend)
### 3.1 Goal Setting
- Users define a concrete performance goal (e.g., *"1 million video views in a week"*).
- The goal determines the target volume of videos to produce and guides iterative content refinement.

### 3.2 n8n Workflow Architecture & Visibility
- **Backend Engine (n8n Only):** All agent workflows and orchestration must be built and executed using **n8n** (do **not** use LangGraph or other agent frameworks). n8n is chosen for easier workflow management and debugging.
- **Frontend Separation:** Only the marketing website and user dashboard are visible in the frontend; all agent execution happens in the backend via n8n workflows.
- **Orchestrator Workflow:** Interprets the user's goal, coordinates all specialized n8n agent workflows, and triggers subsequent rounds of creation based on publishing performance.
- **Trend Discovery Workflow:** Identifies top trending topics across core platforms.
- **Account Analysis Workflow:** Analyzes linked account history, categories, and top-performing videos.
- **Content Creation Workflow:** Handles story research, scripting, animation/video styles, music, theme, and voice-over.
- **Publishing & Measurement Workflow:** Publishes approved videos to linked accounts and returns performance statistics to the Orchestrator.
- **Dashboard Workflow Section:** The dashboard must include a dedicated **Workflow** section where users/admins can visualize the active n8n workflows and inspect/debug issues directly from n8n.

---

## 4. Trend Analysis & Content Selection
### 4.1 Trend Discovery
- Display the **Top 5 trending topics** for each core platform (Instagram, YouTube, Facebook).

### 4.2 Account Performance Comparison
- Compare platform trends against each linked account's:
  - Content categories
  - Highest-performing videos (by engagement, retention, and ranking)
- Analyze **why** top videos performed well, specifically isolating elements such as:
  - Hook
  - Suspense
  - Call-to-Action (CTA)

### 4.3 Story Selection & Scripting
- Display **3 selected story topics** derived from the trend-to-account comparison.
- Research the selected topics and draft short stories and video scripts.
- **Script Structure:** Every script must include:
  1. **Hook**
  2. **Body**
  3. **Suspense**
  4. **Closing CTA**
- **Retention Rule:** Every frame/scene must give viewers a clear reason to keep watching.

---

## 5. Production & Approval Workflows
### 5.1 Story Approval (Pre-Production)
- Present story summaries for user approval before video production begins.
- **Statuses:** `Pending`, `Approved`, `Rejected`.
- **Rejection Feedback:** Users must be able to provide reasons for rejection.
- **Agent Learning:** Agents must learn from rejections and avoid repeating rejected stories or angles.

### 5.2 Video Production
- Show real-time production progress after a story is approved.
- **Aspect Ratios:**
  - **9:16** for Instagram
  - **16:9** suggested for YouTube and Facebook
- **Creative Elements:** Managed by the Creation Agent (animation/video style, music, theme, voice-over).

### 5.3 Video Review & Publishing (Post-Production)
- Users can watch completed videos directly in the platform.
- Users can approve videos or reject them with specific comments.
- Agents apply rejection feedback in subsequent iterations.
- **Strict Gate:** Only explicitly approved videos are published, and each is posted to its respective linked account.

---

## 6. Mobile & Messaging Approvals
- Extend web-based approvals to messaging platforms so users can review and approve stories/videos away from the browser.
- **Primary:** **WhatsApp** (requested first).
- **Secondary:** **Telegram** (suggested).

---

## 7. Video & Account Analytics
### 7.1 Post-Publish Video Performance
- Measure **reach, views, likes, and engagement** after posting.
- Identify why certain videos outperform others so future videos reuse winning patterns.
- Enable the agent to ask for targeted user feedback on specific script elements (**hook**, **body**, or **suspense**).

### 7.2 Account-Wide & Audience Statistics
- Display account-wide platform statistics in the Account section, including available Meta metrics (e.g., likes, shares).
- **Audience Breakdown:**
  - Device
  - Age group
  - Gender
  - Geography
  - Language

### 7.3 Retention & Viewer Behavior
- Track **watch time**.
- Track **early skip rate** (percentage of viewers who skip within **10 seconds** or **20 seconds**).
- Track **subscriptions**, **scrolling past without subscribing**, **comments**, and **likes**.

### 7.4 Discovery & Unmet Demand
- Analyze how viewers found each video.
- Capture **searches that led to the channel for content it does not yet offer**.
- Feed these **unmet searches** back into the ideation pipeline to suggest future videos.

---

## 8. Actionable Implementation Roadmap (Revised)
1. **Phase 1 — Foundation, Auth, Admin Gate & Accounts:** Build the **SMD** cinematic marketing homepage (`Home` / `Login → Dashboard` toggle, hero image slider, large image+text tiles, footer), multi-user SaaS sign-up with **Admin • Auth Queue** approval inside the Admin Dashboard, **Account Setup** tiles (IG/YT/FB) with parameter configuration + **Test & Connect** gate (LinkedIn optional/planned), and step-by-step Meta & Google API setup guides.
2. **Phase 2 — Command Center Shell & n8n Orchestration:** Build the grouped glassmorphic Command Center sidebar, read-only **Overview** sequence snapshot (`Trends → Stories → Videos → Post Audit`), **Agent Configuration** (Trend, Account, Creation in workflow order with custom prompts layered on locked defaults), local **n8n** backend workflows (no LangGraph), and the **embedded n8n iframe (`A10`)** in the left navigation.
3. **Phase 3 — Trends, Competitors & Storyboard Engine:** Build the **Topics | Top Posts | Competitor Creators** tabs, **Tracked Hashtags** pills, **custom IG handle / YT / FB reference input**, **Style Learner / Hook Scorer / Fact Checker** indicators, and **Story Approval Cards** displaying heading + summary (no transcript) with Hook, Body, Suspense, and CTA plus rejection feedback memory.
4. **Phase 4 — Production, Calendar & Side-by-Side Video Review:** Implement the **Production & Weekly Calendar** (Subtitles, Gemini Voiceover, B-Roll & Motion Graphics), dynamic styles (faceless, motion graphics, AI avatar) using **Gemini voices**, **side-by-side Video & Thumbnail review** in 9:16 (IG) and 16:9 (YT/FB), **Saved Collections**, and **"What Pauses the Loop"** safety guardrails.
5. **Phase 5 — Mobile Approvals:** Integrate **Telegram first** (instant & free) for remote approvals, followed by **WhatsApp** once Meta Business verification is completed.
6. **Phase 6 — Analytics, Post Audit & Feedback Loop:** Start with **basic analytics & Post Audit** (Views, Reach, 10s/20s skip rates, Performance vs. Typical, Caption Check, unmet searches), then expand into full Meta metrics and demographic breakdowns (device, age, gender, geography, language) wired back into the n8n Orchestrator.

---

## 9. Deployment Considerations (To Be Finalized)
- **Options to Evaluate:** VPS vs. AWS.
- **First Preference:** **AWS Amplify** (final deployment architecture—including how the frontend and n8n backend are hosted—will be decided once the PRD is complete).
