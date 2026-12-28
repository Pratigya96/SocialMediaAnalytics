import { hashPassword } from "@/lib/auth";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";
export type Platform = "INSTAGRAM" | "YOUTUBE" | "FACEBOOK";

export interface UserRecord {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
  status: ApprovalStatus;
  createdAt: string;
}

export function sanitizeUser(u: UserRecord): Omit<UserRecord, "passwordHash"> {
  const { passwordHash: _omit, ...safe } = u;
  void _omit;
  return safe;
}

export interface SocialAccountRecord {
  platform: Platform;
  displayName: string;
  subtitle: string;
  accountName: string;
  accountId: string;
  isConnected: boolean;
  lastTestedAt: string | null;
}

export interface AgentConfigRecord {
  agentKey: "trend" | "account" | "creation";
  name: string;
  order: number;
  subAgents: string[];
  systemPrompt: string;
  customPrompt: string;
  accent: string;
}

export interface TrendRecord {
  id: string;
  platform: Platform;
  title: string;
  description: string;
  growthLabel: string;
  sourceRef: string;
}

export interface StoryRecord {
  id: string;
  heading: string;
  summary: string;
  hook: string;
  body: string;
  suspense: string;
  cta: string;
  hookScore: number;
  factChecked: boolean;
  status: ApprovalStatus;
  rejectionReason?: string;
}

export interface CompetitorRecord {
  handle: string;
  platform: Platform;
  engagement: string;
  topViralViews: string;
  videosAnalyzed: number;
}

export interface VideoRecord {
  id: string;
  storyId: string;
  title: string;
  platform: Platform;
  aspectRatio: "9:16" | "16:9";
  style: "Faceless Narrated" | "Motion Graphics" | "AI Avatar";
  voiceover: string;
  renderProgress: {
    subtitles: number;
    voiceover: number;
    brollAndMotion: number;
  };
  captionCheck: {
    hook: boolean;
    cta: boolean;
    hashtags: boolean;
    readability: boolean;
  };
  status: ApprovalStatus;
  rejectionComment?: string;
  publishedAt?: string;
}

export interface ScheduleItem {
  day: string;
  label: string;
  platform: Platform;
  aspectRatio: "9:16" | "16:9";
}

export interface CollectionItem {
  id: string;
  title: string;
  count: number;
  category: string;
}

export interface AnalyticsState {
  views: number;
  reach: number;
  watchTimeHours: number;
  likes: number;
  shares: number;
  comments: number;
  subscriptionsGained: number;
  scrollPastRatePct: number;
  skip10sPct: number;
  skip20sPct: number;
  vsTypical: { label: string; value: string; pct: number; tone: "emerald" | "indigo" | "purple" | "amber" }[];
  unmetSearches: { query: string; volume: string; queued: boolean }[];
  demographics: {
    device: { label: string; pct: number }[];
    age: { label: string; pct: number }[];
    gender: { label: string; pct: number }[];
    geography: { label: string; pct: number }[];
    language: { label: string; pct: number }[];
  };
}

export interface TelegramConfigState {
  enabled: boolean;
  chatId: string;
  lastApprovalEvent: string | null;
  whatsappStatus: "PLANNED_PENDING_META_VERIFICATION";
}

export interface AppState {
  users: UserRecord[];
  accounts: SocialAccountRecord[];
  agents: AgentConfigRecord[];
  trends: TrendRecord[];
  hashtags: { tag: string; views: string }[];
  competitors: CompetitorRecord[];
  stories: StoryRecord[];
  videos: VideoRecord[];
  schedule: ScheduleItem[];
  collections: CollectionItem[];
  analytics: AnalyticsState;
  telegram: TelegramConfigState;
  goal: {
    targetViews: number;
    currentViews: number;
    timeframeDays: number;
  };
}

const initialState: AppState = {
  users: [
    {
      id: "u-admin",
      username: "admin",
      email: "admin@smd.local",
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD || "Admin@12345"),
      role: "ADMIN",
      status: "APPROVED",
      createdAt: "2026-12-20T10:00:00Z",
    },
    {
      id: "u-rahul",
      username: "rahul_creator",
      email: "rahul@example.com",
      passwordHash: hashPassword("Creator@123"),
      role: "USER",
      status: "PENDING",
      createdAt: "2026-12-27T04:10:00Z",
    },
    {
      id: "u-priya",
      username: "priya_media",
      email: "priya@example.com",
      passwordHash: hashPassword("Creator@123"),
      role: "USER",
      status: "PENDING",
      createdAt: "2026-12-27T03:54:00Z",
    },
  ],
  accounts: [
    {
      platform: "INSTAGRAM",
      displayName: "Instagram",
      subtitle: "Reels (9:16) & Insights",
      accountName: "@brand_official",
      accountId: "",
      isConnected: false,
      lastTestedAt: null,
    },
    {
      platform: "YOUTUBE",
      displayName: "YouTube",
      subtitle: "16:9 Videos & Analytics API",
      accountName: "Brand Studio",
      accountId: "UC_DEMO_12345",
      isConnected: true,
      lastTestedAt: "2026-12-27T01:00:00Z",
    },
    {
      platform: "FACEBOOK",
      displayName: "Facebook",
      subtitle: "Pages & Meta Metrics",
      accountName: "Brand Page",
      accountId: "",
      isConnected: false,
      lastTestedAt: null,
    },
  ],
  agents: [
    {
      agentKey: "trend",
      name: "1. Trend Agent",
      order: 1,
      subAgents: ["Trend Spotter", "Competitor Tracker", "Hashtag Scout"],
      systemPrompt:
        "Fetch Top 5 trending topics per core platform (IG, YT, FB) and cross-check user-added handles & hashtags.",
      customPrompt: "Focus on AI automation, creator tools, and workflow efficiency.",
      accent: "indigo",
    },
    {
      agentKey: "account",
      name: "2. Account Agent",
      order: 2,
      subAgents: ["Style Learner", "Retention Analyzer", "Audience Profiler"],
      systemPrompt:
        "Compare trends against linked account categories and top videos ranked by engagement, retention, and 10s/20s skip rate.",
      customPrompt: "Prioritize topics matching videos with >65% 10s retention.",
      accent: "emerald",
    },
    {
      agentKey: "creation",
      name: "3. Creation Agent",
      order: 3,
      subAgents: ["Script Writer", "Hook Scorer", "Fact Checker", "Gemini Voice", "Video Assembler"],
      systemPrompt:
        "Draft 3 story summaries with Hook, Body, Suspense, and Closing CTA. Never repeat rejected story angles.",
      customPrompt: "Keep hooks under 3 seconds. Use Gemini Studio voiceover.",
      accent: "purple",
    },
  ],
  trends: [
    { id: "t1", platform: "INSTAGRAM", title: "AI Workflow Automation", description: "Matched to your top hook format", growthLabel: "Rising +42%", sourceRef: "system" },
    { id: "t2", platform: "INSTAGRAM", title: "30-Sec Morning Tech Stack", description: "High save-to-view ratio", growthLabel: "Rising +28%", sourceRef: "system" },
    { id: "t3", platform: "INSTAGRAM", title: "Hidden Smartphone AI Tricks", description: "Broad discovery appeal", growthLabel: "Steady", sourceRef: "system" },
    { id: "t4", platform: "INSTAGRAM", title: "Minimalist Creator Desk", description: "Strong comment engagement", growthLabel: "Rising +19%", sourceRef: "system" },
    { id: "t5", platform: "INSTAGRAM", title: "Fast Solo Side Hustles", description: "High replay potential", growthLabel: "Steady", sourceRef: "system" },
    { id: "t6", platform: "YOUTUBE", title: "Faceless Shorts Case Study", description: "High watch-time potential", growthLabel: "Rising +68%", sourceRef: "system" },
    { id: "t7", platform: "YOUTUBE", title: "n8n Automation Tutorial", description: "Strong search demand", growthLabel: "Rising +54%", sourceRef: "system" },
    { id: "t8", platform: "YOUTUBE", title: "Gemini Voiceover Blind Test", description: "Unmet search match", growthLabel: "Rising +47%", sourceRef: "system" },
    { id: "t9", platform: "YOUTUBE", title: "Budget Creator Gear 2026", description: "Consistent evergreen views", growthLabel: "Steady", sourceRef: "system" },
    { id: "t10", platform: "YOUTUBE", title: "Creator Economy AI Shift", description: "High subscriber conversion", growthLabel: "Rising +22%", sourceRef: "system" },
    { id: "t11", platform: "FACEBOOK", title: "Small Business AI Tools", description: "Strong share rate on FB", growthLabel: "Steady", sourceRef: "system" },
    { id: "t12", platform: "FACEBOOK", title: "Time-Saving Team Workflows", description: "Popular with 25-44 age group", growthLabel: "Rising +31%", sourceRef: "system" },
    { id: "t13", platform: "FACEBOOK", title: "Viral Reel Hook Breakdown", description: "High comment threads", growthLabel: "Rising +26%", sourceRef: "system" },
    { id: "t14", platform: "FACEBOOK", title: "Remote Work Productivity", description: "Broad reach potential", growthLabel: "Steady", sourceRef: "system" },
    { id: "t15", platform: "FACEBOOK", title: "Digital Marketing Myths", description: "Strong watch completion", growthLabel: "Rising +17%", sourceRef: "system" },
  ],
  hashtags: [
    { tag: "aiautomation", views: "2.1M" },
    { tag: "facelessreels", views: "890K" },
    { tag: "n8nworkflow", views: "420K" },
  ],
  competitors: [
    { handle: "@aiwithraj", platform: "INSTAGRAM", engagement: "6.4%", topViralViews: "4.8M", videosAnalyzed: 174 },
    { handle: "@growthlab", platform: "YOUTUBE", engagement: "5.1%", topViralViews: "614K", videosAnalyzed: 62 },
    { handle: "@nocodeguy", platform: "FACEBOOK", engagement: "4.7%", topViralViews: "371K", videosAnalyzed: 49 },
  ],
  stories: [
    {
      id: "s1",
      heading: "How Creators Save 15 Hours/Week with n8n",
      summary: "A fast-paced breakdown showing how automated trend-to-video pipelines replace manual editing without losing originality.",
      hook: "Stop editing 4 hours a day — let workflows do the heavy lifting.",
      body: "Walk through 3 automated stages: Trend Scout, Script + Gemini Voice, and Side-by-Side Approval.",
      suspense: "Wait until you see how many views the first automated reel hit...",
      cta: "Comment 'FLOW' and I will share the exact workflow blueprint.",
      hookScore: 92,
      factChecked: true,
      status: "PENDING",
    },
    {
      id: "s2",
      heading: "Gemini Voice vs Human Narration: Can Viewers Tell?",
      summary: "Side-by-side retention comparison using identical scripts to test viewer skip rate in the first 10 seconds.",
      hook: "One of these voices is AI — and it kept 86% of viewers watching.",
      body: "Play clip A vs clip B, reveal the 10s skip-rate chart, and explain pacing tweaks.",
      suspense: "The winner wasn't the one you'd expect...",
      cta: "Subscribe for Part 2 where we test background music impact.",
      hookScore: 89,
      factChecked: true,
      status: "APPROVED",
    },
    {
      id: "s3",
      heading: "The 3-Second Hook Formula Behind 1M+ View Reels",
      summary: "Dissecting top-performing videos from your linked account to extract repeatable opening-frame patterns.",
      hook: "If viewers swipe in 3 seconds, the rest of your video doesn't exist.",
      body: "Contrast weak intros with curiosity-gap hooks using real retention curves.",
      suspense: "Here is the single word that doubled our watch time...",
      cta: "Save this checklist before scripting your next video.",
      hookScore: 94,
      factChecked: true,
      status: "PENDING",
    },
  ],
  videos: [
    {
      id: "v1",
      storyId: "s1",
      title: "IG Reel #14 — Save 15 Hrs/Wk with n8n",
      platform: "INSTAGRAM",
      aspectRatio: "9:16",
      style: "Motion Graphics",
      voiceover: "Gemini Studio Voice",
      renderProgress: { subtitles: 100, voiceover: 100, brollAndMotion: 100 },
      captionCheck: { hook: true, cta: true, hashtags: true, readability: true },
      status: "PENDING",
    },
    {
      id: "v2",
      storyId: "s2",
      title: "YouTube — Gemini Voice vs Human Narration",
      platform: "YOUTUBE",
      aspectRatio: "16:9",
      style: "Faceless Narrated",
      voiceover: "Gemini Studio Voice",
      renderProgress: { subtitles: 100, voiceover: 100, brollAndMotion: 78 },
      captionCheck: { hook: true, cta: true, hashtags: false, readability: true },
      status: "PENDING",
    },
    {
      id: "v3",
      storyId: "s3",
      title: "Facebook — 3-Second Hook Formula",
      platform: "FACEBOOK",
      aspectRatio: "16:9",
      style: "AI Avatar",
      voiceover: "Gemini Studio Voice",
      renderProgress: { subtitles: 100, voiceover: 100, brollAndMotion: 100 },
      captionCheck: { hook: true, cta: true, hashtags: true, readability: true },
      status: "APPROVED",
      publishedAt: "2026-12-26T18:30:00Z",
    },
  ],
  schedule: [
    { day: "Mon", label: "IG Reel #14", platform: "INSTAGRAM", aspectRatio: "9:16" },
    { day: "Tue", label: "YT Blind Test", platform: "YOUTUBE", aspectRatio: "16:9" },
    { day: "Wed", label: "FB Hook Formula", platform: "FACEBOOK", aspectRatio: "16:9" },
    { day: "Thu", label: "IG AI Hacks", platform: "INSTAGRAM", aspectRatio: "9:16" },
    { day: "Fri", label: "Audit & Re-loop", platform: "YOUTUBE", aspectRatio: "16:9" },
  ],
  collections: [
    { id: "c1", title: "Winning Hooks", count: 14, category: "Scripts" },
    { id: "c2", title: "Viral Thumbnails", count: 22, category: "Design" },
    { id: "c3", title: "B-Roll References", count: 31, category: "Media" },
    { id: "c4", title: "Saved Trends", count: 9, category: "Research" },
  ],
  analytics: {
    views: 420500,
    reach: 618200,
    watchTimeHours: 14200,
    likes: 31400,
    shares: 8920,
    comments: 2140,
    subscriptionsGained: 3840,
    scrollPastRatePct: 28.4,
    skip10sPct: 14.2,
    skip20sPct: 26.8,
    vsTypical: [
      { label: "Views vs. Typical", value: "+34% above avg", pct: 84, tone: "emerald" },
      { label: "Engagement Rate", value: "6.8%", pct: 68, tone: "indigo" },
      { label: "Save Rate", value: "4.1%", pct: 55, tone: "purple" },
      { label: "10s Skip Rate (lower is better)", value: "14.2%", pct: 24, tone: "emerald" },
      { label: "20s Skip Rate", value: "26.8%", pct: 42, tone: "amber" },
    ],
    unmetSearches: [
      { query: "n8n Instagram auto poster", volume: "14.2K/mo", queued: false },
      { query: "Gemini voiceover vs ElevenLabs", volume: "9.8K/mo", queued: false },
      { query: "faceless YouTube shorts workflow", volume: "21.4K/mo", queued: false },
    ],
    demographics: {
      device: [
        { label: "Mobile", pct: 78 },
        { label: "Desktop", pct: 18 },
        { label: "Tablet / TV", pct: 4 },
      ],
      age: [
        { label: "18–24", pct: 34 },
        { label: "25–34", pct: 41 },
        { label: "35–44", pct: 17 },
        { label: "45+", pct: 8 },
      ],
      gender: [
        { label: "Male", pct: 58 },
        { label: "Female", pct: 40 },
        { label: "Other", pct: 2 },
      ],
      geography: [
        { label: "India", pct: 46 },
        { label: "United States", pct: 24 },
        { label: "United Kingdom", pct: 11 },
        { label: "Other", pct: 19 },
      ],
      language: [
        { label: "English", pct: 64 },
        { label: "Hindi", pct: 29 },
        { label: "Other", pct: 7 },
      ],
    },
  },
  telegram: {
    enabled: false,
    chatId: "",
    lastApprovalEvent: null,
    whatsappStatus: "PLANNED_PENDING_META_VERIFICATION",
  },
  goal: {
    targetViews: 1000000,
    currentViews: 420500,
    timeframeDays: 7,
  },
};

declare global {
  // eslint-disable-next-line no-var
  var __smdState: AppState | undefined;
}

export function getStore(): AppState {
  if (!global.__smdState) {
    global.__smdState = structuredClone(initialState);
  }
  return global.__smdState;
}
