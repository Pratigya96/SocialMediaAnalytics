"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  AgentConfigRecord,
  AnalyticsState,
  ApprovalStatus,
  CollectionItem,
  CompetitorRecord,
  Platform,
  ScheduleItem,
  SocialAccountRecord,
  StoryRecord,
  TelegramConfigState,
  TrendRecord,
  UserRecord,
  VideoRecord,
} from "@/lib/store";

type PanelId =
  | "overview"
  | "accounts"
  | "agents"
  | "storyboard"
  | "production"
  | "review"
  | "collections"
  | "telegram"
  | "n8n"
  | "analytics"
  | "admin";

const N8N_URL = process.env.NEXT_PUBLIC_N8N_URL || "http://localhost:5678";

const TONE_CLASS: Record<string, string> = {
  emerald: "bg-emerald-500",
  indigo: "bg-indigo-500",
  purple: "bg-purple-500",
  amber: "bg-amber-500",
};

export default function DashboardPage() {
  const [panel, setPanel] = useState<PanelId>("overview");
  const [trendTab, setTrendTab] = useState<"topics" | "posts" | "creators">("topics");
  const [platformFilter, setPlatformFilter] = useState<"ALL" | Platform>("ALL");
  const [ratioFilter, setRatioFilter] = useState<"ALL" | "9:16" | "16:9">("ALL");
  const [toast, setToast] = useState<string | null>(null);

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [accounts, setAccounts] = useState<SocialAccountRecord[]>([]);
  const [agents, setAgents] = useState<AgentConfigRecord[]>([]);
  const [trends, setTrends] = useState<TrendRecord[]>([]);
  const [hashtags, setHashtags] = useState<{ tag: string; views: string }[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorRecord[]>([]);
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsState | null>(null);
  const [telegram, setTelegram] = useState<TelegramConfigState | null>(null);
  const [goal, setGoal] = useState({ targetViews: 1000000, currentViews: 420500, timeframeDays: 7 });

  const [connectModal, setConnectModal] = useState<SocialAccountRecord | null>(null);
  const [formAccountId, setFormAccountId] = useState("");
  const [formToken, setFormToken] = useState("");
  const [customRef, setCustomRef] = useState("");
  const [customRefPlatform, setCustomRefPlatform] = useState<Platform>("INSTAGRAM");
  const [newHashtag, setNewHashtag] = useState("");
  const [tgChatId, setTgChatId] = useState("");
  const [showIframe, setShowIframe] = useState(false);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  async function loadAll() {
    const meRes = await fetch("/api/auth/me");
    if (meRes.status === 401) {
      window.location.href = "/login";
      return;
    }

    const [uRes, aRes, agRes, tRes, sRes, vRes, tgRes, anRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/accounts"),
      fetch("/api/agents"),
      fetch("/api/trends"),
      fetch("/api/stories"),
      fetch("/api/videos"),
      fetch("/api/telegram"),
      fetch("/api/analytics"),
    ]);
    const [aData, agData, tData, sData, vData, tgData, anData] = await Promise.all([
      aRes.json(),
      agRes.json(),
      tRes.json(),
      sRes.json(),
      vRes.json(),
      tgRes.json(),
      anRes.json(),
    ]);
    if (uRes.ok) {
      const uData = await uRes.json();
      setUsers(uData.users || []);
    } else {
      setUsers([]);
    }
    setAccounts(aData.accounts || []);
    setAgents(agData.agents || []);
    setTrends(tData.trends || []);
    setHashtags(tData.hashtags || []);
    setCompetitors(tData.competitors || []);
    setStories(sData.stories || []);
    if (sData.goal) setGoal(sData.goal);
    setVideos(vData.videos || []);
    setSchedule(vData.schedule || []);
    setCollections(vData.collections || []);
    setTelegram(tgData.telegram || null);
    if (tgData.telegram?.chatId) setTgChatId(tgData.telegram.chatId);
    setAnalytics(anData.analytics || null);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleTestAndConnect() {
    if (!connectModal) return;
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: connectModal.platform,
        accountId: formAccountId,
        accessToken: formToken,
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Connection test failed");
    setAccounts((prev) =>
      prev.map((a) => (a.platform === connectModal.platform ? data.account : a))
    );
    setConnectModal(null);
    setFormAccountId("");
    setFormToken("");
    notify(data.message || "Connected!");
  }

  async function saveAgentPrompt(agentKey: AgentConfigRecord["agentKey"], customPrompt: string) {
    const res = await fetch("/api/agents", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentKey, customPrompt }),
    });
    if (res.ok) notify(`Saved custom instructions for ${agentKey} agent.`);
  }

  async function addReference() {
    if (!customRef.trim()) return notify("Enter an IG handle or YT/FB URL.");
    const res = await fetch("/api/trends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "reference", value: customRef, platform: customRefPlatform }),
    });
    const data = await res.json();
    if (res.ok) {
      setTrends((prev) => [data.trend, ...prev]);
      setCustomRef("");
      notify(`Added reference: ${data.trend.title}`);
    }
  }

  async function addHashtag() {
    if (!newHashtag.trim()) return;
    const res = await fetch("/api/trends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "hashtag", value: newHashtag }),
    });
    const data = await res.json();
    if (res.ok) {
      setHashtags((prev) => [...prev, data.hashtag]);
      setNewHashtag("");
      notify(`Now tracking #${data.hashtag.tag}`);
    }
  }

  async function updateStoryStatus(storyId: string, status: ApprovalStatus) {
    let rejectionReason: string | undefined;
    if (status === "REJECTED") {
      const reason = window.prompt("Reason for rejection (agents will learn & avoid repeating):");
      if (!reason) return;
      rejectionReason = reason;
    }
    const res = await fetch("/api/stories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId, status, rejectionReason }),
    });
    const data = await res.json();
    if (res.ok) {
      setStories((prev) => prev.map((s) => (s.id === storyId ? data.story : s)));
      notify(status === "APPROVED" ? "Story approved for production!" : "Rejection feedback saved.");
    }
  }

  async function updateVideoStatus(videoId: string, status: ApprovalStatus) {
    let rejectionComment: string | undefined;
    if (status === "REJECTED") {
      const comment = window.prompt("Comment for video revision:");
      if (!comment) return;
      rejectionComment = comment;
    }
    const res = await fetch("/api/videos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, status, rejectionComment }),
    });
    const data = await res.json();
    if (res.ok) {
      setVideos((prev) => prev.map((v) => (v.id === videoId ? data.video : v)));
      notify(
        status === "APPROVED"
          ? "Video approved & queued to publish!"
          : "Revision feedback sent to Creation Agent."
      );
    }
  }

  async function connectTelegram() {
    const res = await fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CONNECT", chatId: tgChatId }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Failed to connect Telegram");
    setTelegram(data.telegram);
    notify("Telegram bot connected for mobile approvals!");
  }

  async function simulateTelegramApproval() {
    const res = await fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SIMULATE_APPROVE", storyId: "s1" }),
    });
    const data = await res.json();
    if (res.ok) {
      setTelegram(data.telegram);
      if (data.story) {
        setStories((prev) => prev.map((s) => (s.id === data.story.id ? data.story : s)));
      }
      notify("Simulated Telegram approval synced to Storyboard!");
    }
  }

  async function queueUnmetSearch(query: string) {
    const res = await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const data = await res.json();
    if (res.ok) {
      setAnalytics(data.analytics);
      const tRes = await fetch("/api/trends");
      const tData = await tRes.json();
      setTrends(tData.trends || []);
      notify(`Queued "${query}" into Trends & Storyboards!`);
    }
  }

  async function updateUserStatus(userId: string, status: ApprovalStatus) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, status }),
    });
    const data = await res.json();
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? data.user : u)));
      notify(`User marked as ${status}.`);
    }
  }

  const pendingUsers = users.filter((u) => u.status === "PENDING");
  const filteredTrends =
    platformFilter === "ALL" ? trends : trends.filter((t) => t.platform === platformFilter);
  const filteredVideos =
    ratioFilter === "ALL" ? videos : videos.filter((v) => v.aspectRatio === ratioFilter);
  const approvedStoriesCount = stories.filter((s) => s.status === "APPROVED").length;
  const pendingStoriesCount = stories.filter((s) => s.status === "PENDING").length;
  const goalPct = Math.round((goal.currentViews / goal.targetViews) * 100);

  const navClass = (id: PanelId) =>
    `w-full text-left px-3 py-2 rounded-lg text-[13px] transition flex items-center justify-between ${
      panel === id
        ? "bg-indigo-500/20 text-white font-semibold border-l-2 border-indigo-400"
        : "text-zinc-300 hover:bg-zinc-900"
    }`;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#06060a]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-zinc-900 border border-emerald-500/40 text-emerald-300 text-xs font-medium shadow-2xl">
          {toast}
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="w-full md:w-64 bg-zinc-950/95 border-r border-zinc-800/80 p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-4">
          <div className="px-2 flex items-center justify-between">
            <Link
              href="/"
              className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white to-indigo-400 bg-clip-text text-transparent"
            >
              SMD
            </Link>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-live" /> All Phases
            </span>
          </div>

          <nav className="space-y-0.5">
            <div className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Command Center
            </div>
            <button onClick={() => setPanel("overview")} className={navClass("overview")}>Overview</button>
            <button onClick={() => setPanel("accounts")} className={navClass("accounts")}>Account Setup</button>
            <button onClick={() => setPanel("agents")} className={navClass("agents")}>Agent Configuration</button>

            <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Content Planner
            </div>
            <button onClick={() => setPanel("storyboard")} className={navClass("storyboard")}>
              <span>Trends &amp; Storyboards</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                {pendingStoriesCount}
              </span>
            </button>
            <button onClick={() => setPanel("production")} className={navClass("production")}>Production &amp; Calendar</button>
            <button onClick={() => setPanel("review")} className={navClass("review")}>
              <span>Video Review</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                {videos.length}
              </span>
            </button>
            <button onClick={() => setPanel("collections")} className={navClass("collections")}>Saved Collections</button>

            <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Approvals &amp; System
            </div>
            <button onClick={() => setPanel("telegram")} className={navClass("telegram")}>Mobile Approvals (TG)</button>
            <button onClick={() => setPanel("n8n")} className={navClass("n8n")}>n8n Workflows (A10)</button>
            <button onClick={() => setPanel("analytics")} className={navClass("analytics")}>Analytics &amp; Post Audit</button>

            <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Administration
            </div>
            <button onClick={() => setPanel("admin")} className={navClass("admin")}>
              <span className="text-amber-300/90">Admin • Auth Queue</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                {pendingUsers.length}
              </span>
            </button>
          </nav>

          <div
            onClick={() => setPanel("review")}
            className="cursor-pointer p-3 rounded-2xl bg-gradient-to-br from-indigo-950/70 to-zinc-900 border border-indigo-500/30 hover:border-indigo-400/60 transition space-y-1"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Next Up</div>
            <div className="text-xs font-semibold text-white">IG Reel #14 Ready</div>
            <div className="text-[11px] text-zinc-400">9:16 + Thumbnail → Review</div>
          </div>
        </div>

        <button
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            localStorage.removeItem("smd_logged_in");
            localStorage.removeItem("smd_user");
            window.location.href = "/";
          }}
          className="mt-4 w-full px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-400 text-left transition"
        >
          ← Sign Out to Home
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="px-6 md:px-8 py-4 border-b border-zinc-800/70 bg-zinc-950/50 backdrop-blur flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight">Good afternoon, Creator</h1>
            <p className="text-xs text-zinc-400">
              Active Goal:{" "}
              <span className="text-indigo-400 font-semibold">
                {goal.targetViews.toLocaleString()} views in {goal.timeframeDays} days
              </span>{" "}
              • {goalPct}% achieved
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl glass text-[11px] text-zinc-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 dot-live" />
            n8n Target: {N8N_URL}
          </div>
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
          {/* OVERVIEW */}
          {panel === "overview" && (
            <div className="space-y-6 animate-fade-up">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="tile-hover glass rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Current Views</div>
                  <div className="text-2xl font-bold mt-1">
                    {(goal.currentViews / 1000).toFixed(1)}K{" "}
                    <span className="text-xs text-emerald-400">+18%</span>
                  </div>
                </div>
                <div className="tile-hover glass rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Connected Accounts</div>
                  <div className="text-2xl font-bold mt-1">
                    {accounts.filter((a) => a.isConnected).length} / {accounts.length}
                  </div>
                </div>
                <div className="tile-hover glass rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Trends Fetched</div>
                  <div className="text-2xl font-bold mt-1">{trends.length}</div>
                </div>
                <div className="tile-hover glass rounded-2xl p-4">
                  <div className="text-xs text-zinc-400">Videos Ready</div>
                  <div className="text-2xl font-bold mt-1">
                    {videos.length} <span className="text-xs text-amber-400">Active</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Pipeline Progress Snapshot (Click any stage to open)
                </div>
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                  <button onClick={() => setPanel("storyboard")} className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5">
                    <div className="text-[11px] font-bold text-indigo-400 uppercase">Step 1 • Trends</div>
                    <div className="text-2xl font-bold">{trends.length} Trends</div>
                    <p className="text-xs text-zinc-400">IG, YT, FB + custom refs</p>
                  </button>
                  <div className="hidden lg:flex items-center text-indigo-400 text-2xl font-bold animate-arrow">→</div>
                  <button onClick={() => setPanel("storyboard")} className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-400 uppercase">Step 2 • Stories</div>
                    <div className="text-2xl font-bold">{stories.length} Stories</div>
                    <p className="text-xs text-zinc-400">{approvedStoriesCount} Approved • {pendingStoriesCount} Pending</p>
                  </button>
                  <div className="hidden lg:flex items-center text-indigo-400 text-2xl font-bold animate-arrow">→</div>
                  <button onClick={() => setPanel("review")} className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5">
                    <div className="text-[11px] font-bold text-purple-400 uppercase">Step 3 • Videos</div>
                    <div className="text-2xl font-bold">{videos.length} Renders</div>
                    <p className="text-xs text-zinc-400">9:16 &amp; 16:9 side-by-side</p>
                  </button>
                  <div className="hidden lg:flex items-center text-indigo-400 text-2xl font-bold animate-arrow">→</div>
                  <button onClick={() => setPanel("analytics")} className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-400 uppercase">Step 4 • Post Audit</div>
                    <div className="text-2xl font-bold">{analytics?.unmetSearches.length || 0} Signals</div>
                    <p className="text-xs text-zinc-400">Unmet search demand</p>
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold">What Pauses the Loop (Safety Guardrails)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex justify-between"><span>You reject a reel</span><span className="text-emerald-400">●</span></div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex justify-between"><span>Risky claim</span><span className="text-amber-400">●</span></div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex justify-between"><span>Angry comment</span><span className="text-zinc-500">○</span></div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex justify-between"><span>Viral spike</span><span className="text-indigo-400">★</span></div>
                </div>
              </div>
            </div>
          )}

          {/* ACCOUNT SETUP */}
          {panel === "accounts" && (
            <div className="space-y-6 animate-fade-up">
              <div>
                <h2 className="text-2xl font-bold">Account Setup</h2>
                <p className="text-sm text-zinc-400">
                  Tiles show <strong>Connected</strong> only after parameter testing succeeds. See{" "}
                  <code>SMD/docs/API_Setup_Guides.md</code>.
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {accounts.map((acc) => (
                  <div key={acc.platform} className="tile-hover glass p-6 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{acc.displayName}</div>
                        <div className="text-[11px] text-zinc-400">{acc.subtitle}</div>
                      </div>
                      <span className={`text-[11px] px-2.5 py-1 rounded-full ${acc.isConnected ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-zinc-400"}`}>
                        {acc.isConnected ? "Connected" : "Not Connected"}
                      </span>
                    </div>
                    {acc.isConnected ? (
                      <button onClick={() => notify(`Exploring ${acc.displayName} (${acc.accountName})`)} className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold">Explore Account</button>
                    ) : (
                      <button onClick={() => setConnectModal(acc)} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">Connect</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AGENT CONFIGURATION */}
          {panel === "agents" && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="text-2xl font-bold">Agent Configuration (Workflow Order)</h2>
                <p className="text-sm text-zinc-400">Add custom prompts on top of locked system defaults.</p>
              </div>
              {agents.map((ag) => (
                <div key={ag.agentKey} className="glass p-5 rounded-2xl space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <span className="font-bold text-indigo-300">{ag.name}</span>
                      <span className="ml-2 text-[11px] text-zinc-400">Sub-agents: {ag.subAgents.join(" • ")}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">System Default Locked</span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 text-[11px] text-zinc-400">{ag.systemPrompt}</div>
                  <textarea
                    rows={2}
                    value={ag.customPrompt}
                    onChange={(e) => setAgents((prev) => prev.map((item) => (item.agentKey === ag.agentKey ? { ...item, customPrompt: e.target.value } : item)))}
                    className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button onClick={() => saveAgentPrompt(ag.agentKey, ag.customPrompt)} className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">Save Custom Instructions</button>
                </div>
              ))}
            </div>
          )}

          {/* TRENDS & STORYBOARDS */}
          {panel === "storyboard" && (
            <div className="space-y-6 animate-fade-up">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Trends &amp; Storyboards</h2>
                  <div className="flex gap-2 mt-2.5 text-xs">
                    {(["topics", "posts", "creators"] as const).map((t) => (
                      <button key={t} onClick={() => setTrendTab(t)} className={`px-3 py-1.5 rounded-lg capitalize transition ${trendTab === t ? "bg-indigo-600 text-white font-semibold" : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"}`}>
                        {t === "creators" ? "Competitor Creators" : t === "posts" ? "Top Posts" : "Topics"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select value={customRefPlatform} onChange={(e) => setCustomRefPlatform(e.target.value as Platform)} className="px-2.5 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
                    <option value="INSTAGRAM">IG</option><option value="YOUTUBE">YT</option><option value="FACEBOOK">FB</option>
                  </select>
                  <input value={customRef} onChange={(e) => setCustomRef(e.target.value)} placeholder="Add handle or URL..." className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs w-52 focus:border-indigo-500 focus:outline-none" />
                  <button onClick={addReference} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">+ Add Reference</button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-zinc-400 font-medium">Tracked Hashtags:</span>
                {hashtags.map((h) => (<span key={h.tag} className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-indigo-300">#{h.tag} · {h.views}</span>))}
                <input value={newHashtag} onChange={(e) => setNewHashtag(e.target.value)} placeholder="new hashtag" className="px-2.5 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-xs w-28" />
                <button onClick={addHashtag} className="px-2.5 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200">+ Add</button>
              </div>

              {trendTab === "topics" && (
                <div className="space-y-3">
                  <div className="flex gap-2 text-xs">
                    {(["ALL", "INSTAGRAM", "YOUTUBE", "FACEBOOK"] as const).map((p) => (
                      <button key={p} onClick={() => setPlatformFilter(p)} className={`px-2.5 py-1 rounded-md ${platformFilter === p ? "bg-zinc-200 text-zinc-950 font-semibold" : "bg-zinc-900 text-zinc-400"}`}>{p}</button>
                    ))}
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {filteredTrends.map((t) => (
                      <div key={t.id} className="tile-hover glass p-4 rounded-xl space-y-1.5">
                        <div className="flex justify-between text-[11px]"><span className="font-bold text-indigo-400">{t.platform}</span><span className="text-emerald-400">{t.growthLabel}</span></div>
                        <div className="font-semibold text-sm">{t.title}</div>
                        <p className="text-[11px] text-zinc-400">{t.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {trendTab === "creators" && (
                <div className="grid md:grid-cols-3 gap-4 text-xs">
                  {competitors.map((c) => (
                    <div key={c.handle} className="glass p-4 rounded-xl space-y-1">
                      <div className="font-bold text-white">{c.handle}</div>
                      <div className="text-zinc-400">{c.platform} • {c.engagement} eng • {c.videosAnalyzed} videos • Top: <span className="text-emerald-400">{c.topViralViews}</span></div>
                    </div>
                  ))}
                </div>
              )}

              {trendTab === "posts" && (
                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="glass p-4 rounded-xl flex justify-between items-center"><div><div className="font-semibold">&quot;I replaced 4 editing tools with n8n&quot;</div><div className="text-zinc-400 mt-0.5">Instagram Reel • 8.4% engagement</div></div><span className="text-emerald-400 font-bold">1.2M views</span></div>
                  <div className="glass p-4 rounded-xl flex justify-between items-center"><div><div className="font-semibold">&quot;Gemini Voice vs ElevenLabs Blind Test&quot;</div><div className="text-zinc-400 mt-0.5">YouTube Video • 6.9% engagement</div></div><span className="text-indigo-400 font-bold">485K views</span></div>
                </div>
              )}

              <div className="space-y-4 pt-2">
                <h3 className="text-lg font-bold">Selected Storyboards for Approval</h3>
                {stories.map((st) => (
                  <div key={st.id} className="glass p-6 rounded-2xl space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.status === "APPROVED" ? "bg-emerald-500/20 text-emerald-300" : st.status === "REJECTED" ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"}`}>{st.status}</span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-[11px]">Hook Score: {st.hookScore}/100</span>
                        {st.factChecked && <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px]">Fact Check ✓</span>}
                      </div>
                      <h4 className="text-lg font-bold">{st.heading}</h4>
                      <p className="text-xs text-zinc-400 mt-1">Summary: {st.summary}</p>
                      {st.rejectionReason && <p className="text-xs text-rose-400 mt-1.5">Rejection reason saved: {st.rejectionReason}</p>}
                    </div>
                    <div className="grid md:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800"><strong className="text-indigo-400 block mb-1">Hook</strong>{st.hook}</div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800"><strong className="text-indigo-400 block mb-1">Body</strong>{st.body}</div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800"><strong className="text-indigo-400 block mb-1">Suspense</strong>{st.suspense}</div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800"><strong className="text-indigo-400 block mb-1">CTA</strong>{st.cta}</div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button onClick={() => updateStoryStatus(st.id, "APPROVED")} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">Approve Story</button>
                      <button onClick={() => updateStoryStatus(st.id, "REJECTED")} className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold">Reject with Reason</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 4: PRODUCTION & CALENDAR */}
          {panel === "production" && (
            <div className="space-y-6 animate-fade-up">
              <h2 className="text-2xl font-bold">Production Pipeline &amp; Weekly Calendar</h2>
              <div className="space-y-4">
                {videos.map((v) => (
                  <div key={v.id} className="glass p-5 rounded-2xl space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div className="font-semibold text-sm">{v.title}</div>
                      <div className="text-[11px] text-zinc-400">{v.style} • {v.voiceover} • {v.aspectRatio}</div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3 text-xs">
                      <div><div className="flex justify-between mb-1"><span>Subtitles</span><span>{v.renderProgress.subtitles}%</span></div><div className="h-2 rounded-full bg-zinc-800"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${v.renderProgress.subtitles}%` }} /></div></div>
                      <div><div className="flex justify-between mb-1"><span>Gemini Voiceover</span><span>{v.renderProgress.voiceover}%</span></div><div className="h-2 rounded-full bg-zinc-800"><div className="h-full bg-indigo-500 rounded-full" style={{ width: `${v.renderProgress.voiceover}%` }} /></div></div>
                      <div><div className="flex justify-between mb-1"><span>B-Roll &amp; Motion</span><span>{v.renderProgress.brollAndMotion}%</span></div><div className="h-2 rounded-full bg-zinc-800"><div className="h-full bg-purple-500 rounded-full" style={{ width: `${v.renderProgress.brollAndMotion}%` }} /></div></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                {schedule.map((s) => (
                  <div key={s.day} className="glass p-4 rounded-xl space-y-2">
                    <div className="font-bold text-zinc-400">{s.day}</div>
                    <div className="p-2 rounded bg-indigo-500/15 text-indigo-300 font-medium">{s.label}</div>
                    <div className="text-[10px] text-zinc-500">{s.platform} • {s.aspectRatio}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 4: VIDEO REVIEW (Side-by-Side Video & Thumbnail) */}
          {panel === "review" && (
            <div className="space-y-6 animate-fade-up">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="text-2xl font-bold">Video Review (Side-by-Side)</h2>
                <div className="flex gap-2 text-xs">
                  {(["ALL", "9:16", "16:9"] as const).map((r) => (
                    <button key={r} onClick={() => setRatioFilter(r)} className={`px-3 py-1 rounded-lg ${ratioFilter === r ? "bg-indigo-600 text-white font-semibold" : "bg-zinc-900 border border-zinc-800 text-zinc-400"}`}>{r}</button>
                  ))}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {filteredVideos.map((v) => (
                  <div key={v.id} className="glass p-5 rounded-2xl space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <div className="text-sm font-semibold">{v.title}</div>
                        <div className="text-[11px] text-zinc-400">{v.platform} ({v.aspectRatio}) • {v.style}</div>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${v.status === "APPROVED" ? "bg-emerald-500/20 text-emerald-300" : v.status === "REJECTED" ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"}`}>{v.status}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`${v.aspectRatio === "9:16" ? "aspect-[9/16] max-h-60" : "aspect-video"} rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs text-zinc-500`}>▶ {v.aspectRatio} Video</div>
                      <div className={`${v.aspectRatio === "9:16" ? "aspect-[9/16] max-h-60" : "aspect-video"} rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs text-zinc-500`}>🖼️ {v.aspectRatio} Thumbnail</div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      <span className={v.captionCheck.hook ? "text-emerald-400" : "text-amber-400"}>{v.captionCheck.hook ? "✓" : "!"} Hook</span>
                      <span className={v.captionCheck.cta ? "text-emerald-400" : "text-amber-400"}>{v.captionCheck.cta ? "✓" : "!"} CTA</span>
                      <span className={v.captionCheck.hashtags ? "text-emerald-400" : "text-amber-400"}>{v.captionCheck.hashtags ? "✓" : "!"} Hashtags</span>
                      <span className={v.captionCheck.readability ? "text-emerald-400" : "text-amber-400"}>{v.captionCheck.readability ? "✓" : "!"} Readability</span>
                    </div>
                    {v.rejectionComment && <p className="text-xs text-rose-400">Comment: {v.rejectionComment}</p>}
                    <div className="flex gap-2">
                      <button onClick={() => updateVideoStatus(v.id, "APPROVED")} className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">Approve &amp; Publish</button>
                      <button onClick={() => updateVideoStatus(v.id, "REJECTED")} className="flex-1 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold">Reject &amp; Comment</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 4: SAVED COLLECTIONS */}
          {panel === "collections" && (
            <div className="space-y-5 animate-fade-up">
              <h2 className="text-2xl font-bold">Saved Collections</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {collections.map((c) => (
                  <div key={c.id} className="tile-hover glass p-5 rounded-2xl space-y-2">
                    <div className="h-24 rounded-xl bg-gradient-to-br from-indigo-900/50 via-zinc-900 to-purple-900/40" />
                    <div className="font-semibold text-sm">{c.title}</div>
                    <div className="text-xs text-zinc-400">{c.count} items • {c.category}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 5: MOBILE APPROVALS (TELEGRAM FIRST) */}
          {panel === "telegram" && telegram && (
            <div className="space-y-5 animate-fade-up">
              <h2 className="text-2xl font-bold">Mobile Approvals — Telegram First</h2>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="glass p-6 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="font-semibold">Telegram Bot Approvals</div>
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full ${telegram.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>{telegram.enabled ? "Connected" : "Not Connected"}</span>
                  </div>
                  <p className="text-xs text-zinc-400">See <code>SMD/docs/Telegram_Setup_Guide.md</code> to create a free bot with @BotFather.</p>
                  <input value={tgChatId} onChange={(e) => setTgChatId(e.target.value)} placeholder="Your Telegram Chat ID" className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs" />
                  <div className="flex gap-2">
                    <button onClick={connectTelegram} className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">Connect Telegram</button>
                    <button onClick={simulateTelegramApproval} className="flex-1 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold">Simulate Approve</button>
                  </div>
                  {telegram.lastApprovalEvent && <div className="text-xs text-emerald-400">Last event: {telegram.lastApprovalEvent}</div>}
                </div>
                <div className="glass p-6 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="font-semibold">WhatsApp Business API</div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300">Phase 5b</span>
                  </div>
                  <p className="text-xs text-zinc-400">Scheduled after Meta Business verification is complete. Telegram handles remote approvals immediately.</p>
                </div>
              </div>
            </div>
          )}

          {/* EMBEDDED n8n */}
          {panel === "n8n" && (
            <div className="space-y-4 animate-fade-up">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-2xl font-bold">n8n Workflows (A10 • Embedded)</h2>
                  <p className="text-xs text-zinc-400">Workflow JSONs saved in <code>SMD/n8n-workflows/</code>.</p>
                </div>
                <button onClick={() => setShowIframe((v) => !v)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">
                  {showIframe ? "Show Pipeline Diagram" : "Load Live n8n Iframe"}
                </button>
              </div>
              {showIframe ? (
                <iframe src={N8N_URL} title="Embedded n8n" className="w-full h-[540px] rounded-2xl border border-zinc-800 bg-zinc-950" />
              ) : (
                <div className="h-[400px] rounded-2xl glass p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-indigo-500/40">Orchestrator</div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-emerald-500/40">Production (Phase 4)</div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-amber-500/40">Telegram (Phase 5)</div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-purple-500/40">Analytics Loop (Phase 6)</div>
                  </div>
                  <p className="text-xs text-zinc-400 max-w-md">Start local n8n at <code>{N8N_URL}</code> and click <strong>Load Live n8n Iframe</strong>.</p>
                </div>
              )}
            </div>
          )}

          {/* PHASE 6: ANALYTICS & POST AUDIT */}
          {panel === "analytics" && analytics && (
            <div className="space-y-6 animate-fade-up">
              <h2 className="text-2xl font-bold">Analytics &amp; Post Audit</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="tile-hover glass p-4 rounded-2xl"><div className="text-xs text-zinc-400">Views</div><div className="text-2xl font-bold mt-1">{(analytics.views / 1000).toFixed(1)}K</div></div>
                <div className="tile-hover glass p-4 rounded-2xl"><div className="text-xs text-zinc-400">Watch Time</div><div className="text-2xl font-bold mt-1">{analytics.watchTimeHours.toLocaleString()}h</div></div>
                <div className="tile-hover glass p-4 rounded-2xl"><div className="text-xs text-zinc-400">10s / 20s Skip</div><div className="text-2xl font-bold mt-1">{analytics.skip10sPct}% / {analytics.skip20sPct}%</div></div>
                <div className="tile-hover glass p-4 rounded-2xl"><div className="text-xs text-zinc-400">New Subscribers</div><div className="text-2xl font-bold mt-1 text-emerald-400">+{analytics.subscriptionsGained.toLocaleString()}</div></div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass p-5 rounded-2xl space-y-4">
                  <h3 className="text-sm font-bold">Performance vs. Typical</h3>
                  <div className="space-y-3 text-xs">
                    {analytics.vsTypical.map((m) => (
                      <div key={m.label}>
                        <div className="flex justify-between mb-1"><span>{m.label}</span><span className="text-zinc-300 font-medium">{m.value}</span></div>
                        <div className="h-2 rounded-full bg-zinc-800"><div className={`h-full rounded-full ${TONE_CLASS[m.tone]}`} style={{ width: `${m.pct}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="glass p-5 rounded-2xl space-y-4">
                  <h3 className="text-sm font-bold">Unmet Searches (Click to Queue to Trends)</h3>
                  <div className="space-y-2 text-xs">
                    {analytics.unmetSearches.map((u) => (
                      <div key={u.query} className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-white">&quot;{u.query}&quot;</div>
                          <div className="text-zinc-400">{u.volume} searches</div>
                        </div>
                        <button
                          disabled={u.queued}
                          onClick={() => queueUnmetSearch(u.query)}
                          className={`px-3 py-1.5 rounded-lg font-semibold ${u.queued ? "bg-emerald-500/20 text-emerald-300" : "bg-indigo-600 hover:bg-indigo-500 text-white"}`}
                        >
                          {u.queued ? "Queued ✓" : "+ Queue"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-xs">
                {Object.entries(analytics.demographics).map(([key, rows]) => (
                  <div key={key} className="glass p-4 rounded-2xl space-y-2">
                    <div className="font-bold uppercase tracking-wider text-zinc-400">{key}</div>
                    {rows.map((r) => (
                      <div key={r.label} className="flex justify-between"><span>{r.label}</span><span className="text-indigo-300 font-medium">{r.pct}%</span></div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN AUTH QUEUE */}
          {panel === "admin" && (
            <div className="space-y-4 animate-fade-up">
              <h2 className="text-2xl font-bold">Admin • User Approval Queue</h2>
              <div className="space-y-3">
                {users.map((u) => (
                  <div key={u.id} className="glass p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        {u.username}
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${u.status === "APPROVED" ? "bg-emerald-500/20 text-emerald-300" : u.status === "REJECTED" ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"}`}>{u.status}</span>
                      </div>
                      <div className="text-xs text-zinc-400">{u.email} • Role: {u.role}</div>
                    </div>
                    {u.role !== "ADMIN" && (
                      <div className="flex gap-2">
                        <button onClick={() => updateUserStatus(u.id, "APPROVED")} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">Approve</button>
                        <button onClick={() => updateUserStatus(u.id, "REJECTED")} className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold">Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Connect Account Modal */}
      {connectModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl glass p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold">Configure {connectModal.displayName}</h3>
            <p className="text-xs text-zinc-400">Enter your API credentials. Status turns <strong>Connected</strong> only after the test passes.</p>
            <input value={formAccountId} onChange={(e) => setFormAccountId(e.target.value)} placeholder="Account / Page ID" className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs" />
            <input value={formToken} onChange={(e) => setFormToken(e.target.value)} placeholder="Access Token / API Key" className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs" />
            <div className="flex gap-2 pt-1">
              <button onClick={handleTestAndConnect} className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">Test &amp; Connect</button>
              <button onClick={() => setConnectModal(null)} className="px-4 py-2.5 rounded-xl bg-zinc-800 text-xs">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
