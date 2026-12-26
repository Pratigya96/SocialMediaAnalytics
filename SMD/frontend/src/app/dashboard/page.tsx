"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  AgentConfigRecord,
  ApprovalStatus,
  CompetitorRecord,
  Platform,
  SocialAccountRecord,
  StoryRecord,
  TrendRecord,
  UserRecord,
} from "@/lib/store";

type PanelId =
  | "overview"
  | "accounts"
  | "agents"
  | "storyboard"
  | "review"
  | "n8n"
  | "analytics"
  | "admin";

const N8N_URL = process.env.NEXT_PUBLIC_N8N_URL || "http://localhost:5678";

export default function DashboardPage() {
  const [panel, setPanel] = useState<PanelId>("overview");
  const [trendTab, setTrendTab] = useState<"topics" | "posts" | "creators">("topics");
  const [platformFilter, setPlatformFilter] = useState<"ALL" | Platform>("ALL");
  const [toast, setToast] = useState<string | null>(null);

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [accounts, setAccounts] = useState<SocialAccountRecord[]>([]);
  const [agents, setAgents] = useState<AgentConfigRecord[]>([]);
  const [trends, setTrends] = useState<TrendRecord[]>([]);
  const [hashtags, setHashtags] = useState<{ tag: string; views: string }[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorRecord[]>([]);
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [goal, setGoal] = useState({ targetViews: 1000000, currentViews: 420500, timeframeDays: 7 });

  const [connectModal, setConnectModal] = useState<SocialAccountRecord | null>(null);
  const [formAccountId, setFormAccountId] = useState("");
  const [formToken, setFormToken] = useState("");
  const [customRef, setCustomRef] = useState("");
  const [customRefPlatform, setCustomRefPlatform] = useState<Platform>("INSTAGRAM");
  const [newHashtag, setNewHashtag] = useState("");
  const [showIframe, setShowIframe] = useState(false);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  async function loadAll() {
    const [uRes, aRes, agRes, tRes, sRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/accounts"),
      fetch("/api/agents"),
      fetch("/api/trends"),
      fetch("/api/stories"),
    ]);
    const [uData, aData, agData, tData, sData] = await Promise.all([
      uRes.json(),
      aRes.json(),
      agRes.json(),
      tRes.json(),
      sRes.json(),
    ]);
    setUsers(uData.users || []);
    setAccounts(aData.accounts || []);
    setAgents(agData.agents || []);
    setTrends(tData.trends || []);
    setHashtags(tData.hashtags || []);
    setCompetitors(tData.competitors || []);
    setStories(sData.stories || []);
    if (sData.goal) setGoal(sData.goal);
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
    if (!res.ok) {
      notify(data.error || "Connection test failed");
      return;
    }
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
    if (res.ok) {
      notify(`Saved custom instructions for ${agentKey} agent.`);
    }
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
      notify(
        status === "APPROVED"
          ? "Story approved! Ready for Phase 4 production."
          : "Rejection feedback saved for agent learning."
      );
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
        <div className="space-y-5">
          <div className="px-2 flex items-center justify-between">
            <Link
              href="/"
              className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white to-indigo-400 bg-clip-text text-transparent"
            >
              SMD
            </Link>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 dot-live" /> Phases 1–3
            </span>
          </div>

          <nav className="space-y-0.5">
            <div className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Command Center
            </div>
            <button onClick={() => setPanel("overview")} className={navClass("overview")}>
              <span>Overview</span>
            </button>
            <button onClick={() => setPanel("accounts")} className={navClass("accounts")}>
              <span>Account Setup</span>
            </button>
            <button onClick={() => setPanel("agents")} className={navClass("agents")}>
              <span>Agent Configuration</span>
            </button>

            <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Content Planner
            </div>
            <button onClick={() => setPanel("storyboard")} className={navClass("storyboard")}>
              <span>Trends &amp; Storyboards</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                {pendingStoriesCount}
              </span>
            </button>
            <button onClick={() => setPanel("review")} className={navClass("review")}>
              <span>Video Review (Phase 4)</span>
            </button>

            <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              System &amp; Analytics
            </div>
            <button onClick={() => setPanel("n8n")} className={navClass("n8n")}>
              <span>n8n Workflows (A10)</span>
            </button>
            <button onClick={() => setPanel("analytics")} className={navClass("analytics")}>
              <span>Analytics (Phase 6)</span>
            </button>

            <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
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
            onClick={() => setPanel("storyboard")}
            className="cursor-pointer p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/70 to-zinc-900 border border-indigo-500/30 hover:border-indigo-400/60 transition space-y-1"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
              Next Up
            </div>
            <div className="text-xs font-semibold text-white">
              {pendingStoriesCount} Stories Pending
            </div>
            <div className="text-[11px] text-zinc-400">Click to review &amp; approve →</div>
          </div>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("smd_logged_in");
            window.location.href = "/";
          }}
          className="mt-5 w-full px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-400 text-left transition"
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
                  <div className="text-xs text-zinc-400">Stories Approved</div>
                  <div className="text-2xl font-bold mt-1">
                    {approvedStoriesCount} / {stories.length}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Pipeline Progress Snapshot (Click any stage to open)
                </div>
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                  <button
                    onClick={() => setPanel("storyboard")}
                    className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-indigo-400 uppercase">
                      Step 1 • Trends Analyzed
                    </div>
                    <div className="text-2xl font-bold">{trends.length} Trends</div>
                    <p className="text-xs text-zinc-400">IG, YT, FB + custom references</p>
                  </button>
                  <div className="hidden lg:flex items-center text-indigo-400 text-2xl font-bold animate-arrow">
                    →
                  </div>
                  <button
                    onClick={() => setPanel("storyboard")}
                    className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-emerald-400 uppercase">
                      Step 2 • Finalized Stories
                    </div>
                    <div className="text-2xl font-bold">{stories.length} Stories</div>
                    <p className="text-xs text-zinc-400">
                      {approvedStoriesCount} Approved • {pendingStoriesCount} Pending
                    </p>
                  </button>
                  <div className="hidden lg:flex items-center text-indigo-400 text-2xl font-bold animate-arrow">
                    →
                  </div>
                  <button
                    onClick={() => setPanel("review")}
                    className="text-left tile-hover flex-1 p-5 rounded-2xl glass space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-purple-400 uppercase">
                      Step 3 • Video Creation
                    </div>
                    <div className="text-2xl font-bold">Phase 4 Next</div>
                    <p className="text-xs text-zinc-400">9:16 &amp; 16:9 side-by-side review</p>
                  </button>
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
                  <code>SMD/docs/API_Setup_Guides.md</code> for Meta &amp; Google setup.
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
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full ${
                          acc.isConnected
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {acc.isConnected ? "Connected" : "Not Connected"}
                      </span>
                    </div>
                    {acc.isConnected ? (
                      <button
                        onClick={() =>
                          notify(`Exploring ${acc.displayName} (${acc.accountName})`)
                        }
                        className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
                      >
                        Explore Account
                      </button>
                    ) : (
                      <button
                        onClick={() => setConnectModal(acc)}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                      >
                        Connect
                      </button>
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
                <p className="text-sm text-zinc-400">
                  Add custom prompts on top of locked portal-defined system defaults.
                </p>
              </div>
              {agents.map((ag) => (
                <div key={ag.agentKey} className="glass p-5 rounded-2xl space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <span className="font-bold text-indigo-300">{ag.name}</span>
                      <span className="ml-2 text-[11px] text-zinc-400">
                        Sub-agents: {ag.subAgents.join(" • ")}
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      System Default Locked
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 text-[11px] text-zinc-400">
                    {ag.systemPrompt}
                  </div>
                  <textarea
                    rows={2}
                    value={ag.customPrompt}
                    onChange={(e) =>
                      setAgents((prev) =>
                        prev.map((item) =>
                          item.agentKey === ag.agentKey
                            ? { ...item, customPrompt: e.target.value }
                            : item
                        )
                      )
                    }
                    className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    onClick={() => saveAgentPrompt(ag.agentKey, ag.customPrompt)}
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                  >
                    Save Custom Instructions
                  </button>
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
                      <button
                        key={t}
                        onClick={() => setTrendTab(t)}
                        className={`px-3 py-1.5 rounded-lg capitalize transition ${
                          trendTab === t
                            ? "bg-indigo-600 text-white font-semibold"
                            : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {t === "creators" ? "Competitor Creators" : t === "posts" ? "Top Posts" : "Topics"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={customRefPlatform}
                    onChange={(e) => setCustomRefPlatform(e.target.value as Platform)}
                    className="px-2.5 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs"
                  >
                    <option value="INSTAGRAM">IG</option>
                    <option value="YOUTUBE">YT</option>
                    <option value="FACEBOOK">FB</option>
                  </select>
                  <input
                    value={customRef}
                    onChange={(e) => setCustomRef(e.target.value)}
                    placeholder="Add handle or URL..."
                    className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs w-52 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    onClick={addReference}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                  >
                    + Add Reference
                  </button>
                </div>
              </div>

              {/* Tracked Hashtags */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-zinc-400 font-medium">Tracked Hashtags:</span>
                {hashtags.map((h) => (
                  <span
                    key={h.tag}
                    className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-indigo-300"
                  >
                    #{h.tag} · {h.views}
                  </span>
                ))}
                <input
                  value={newHashtag}
                  onChange={(e) => setNewHashtag(e.target.value)}
                  placeholder="new hashtag"
                  className="px-2.5 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-xs w-28"
                />
                <button
                  onClick={addHashtag}
                  className="px-2.5 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                >
                  + Add
                </button>
              </div>

              {trendTab === "topics" && (
                <div className="space-y-3">
                  <div className="flex gap-2 text-xs">
                    {(["ALL", "INSTAGRAM", "YOUTUBE", "FACEBOOK"] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPlatformFilter(p)}
                        className={`px-2.5 py-1 rounded-md ${
                          platformFilter === p
                            ? "bg-zinc-200 text-zinc-950 font-semibold"
                            : "bg-zinc-900 text-zinc-400"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {filteredTrends.map((t) => (
                      <div key={t.id} className="tile-hover glass p-4 rounded-xl space-y-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-bold text-indigo-400">{t.platform}</span>
                          <span className="text-emerald-400">{t.growthLabel}</span>
                        </div>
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
                      <div className="text-zinc-400">
                        {c.platform} • {c.engagement} eng • {c.videosAnalyzed} videos • Top:{" "}
                        <span className="text-emerald-400">{c.topViralViews}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {trendTab === "posts" && (
                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div className="glass p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="font-semibold">&quot;I replaced 4 editing tools with n8n&quot;</div>
                      <div className="text-zinc-400 mt-0.5">Instagram Reel • 8.4% engagement</div>
                    </div>
                    <span className="text-emerald-400 font-bold">1.2M views</span>
                  </div>
                  <div className="glass p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="font-semibold">&quot;Gemini Voice vs ElevenLabs Blind Test&quot;</div>
                      <div className="text-zinc-400 mt-0.5">YouTube Video • 6.9% engagement</div>
                    </div>
                    <span className="text-indigo-400 font-bold">485K views</span>
                  </div>
                </div>
              )}

              {/* Story Approval Cards */}
              <div className="space-y-4 pt-2">
                <h3 className="text-lg font-bold">Selected Storyboards for Approval</h3>
                {stories.map((st) => (
                  <div key={st.id} className="glass p-6 rounded-2xl space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            st.status === "APPROVED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : st.status === "REJECTED"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {st.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-[11px]">
                          Hook Score: {st.hookScore}/100
                        </span>
                        {st.factChecked && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px]">
                            Fact Check ✓
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg font-bold">{st.heading}</h4>
                      <p className="text-xs text-zinc-400 mt-1">Summary: {st.summary}</p>
                      {st.rejectionReason && (
                        <p className="text-xs text-rose-400 mt-1.5">
                          Rejection reason saved for agent learning: {st.rejectionReason}
                        </p>
                      )}
                    </div>
                    <div className="grid md:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                        <strong className="text-indigo-400 block mb-1">Hook</strong>
                        {st.hook}
                      </div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                        <strong className="text-indigo-400 block mb-1">Body</strong>
                        {st.body}
                      </div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                        <strong className="text-indigo-400 block mb-1">Suspense</strong>
                        {st.suspense}
                      </div>
                      <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                        <strong className="text-indigo-400 block mb-1">CTA</strong>
                        {st.cta}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => updateStoryStatus(st.id, "APPROVED")}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
                      >
                        Approve Story
                      </button>
                      <button
                        onClick={() => updateStoryStatus(st.id, "REJECTED")}
                        className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold"
                      >
                        Reject with Reason
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EMBEDDED n8n */}
          {panel === "n8n" && (
            <div className="space-y-4 animate-fade-up">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-2xl font-bold">n8n Workflows (A10 • Embedded)</h2>
                  <p className="text-xs text-zinc-400">
                    Import <code>SMD/n8n-workflows/orchestrator-workflow.json</code> into local n8n.
                  </p>
                </div>
                <button
                  onClick={() => setShowIframe((v) => !v)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                >
                  {showIframe ? "Show Pipeline Diagram" : "Load Live n8n Iframe"}
                </button>
              </div>

              {showIframe ? (
                <iframe
                  src={N8N_URL}
                  title="Embedded n8n"
                  className="w-full h-[540px] rounded-2xl border border-zinc-800 bg-zinc-950"
                />
              ) : (
                <div className="h-[420px] rounded-2xl glass p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-indigo-500/40">
                      Goal Webhook
                    </div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-emerald-500/40">
                      1. Trend Agent
                    </div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-cyan-500/40">
                      2. Account Agent
                    </div>
                    <span className="text-indigo-400 animate-arrow">→</span>
                    <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-purple-500/40">
                      3. Creation Agent
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 max-w-md">
                    Click <strong>Load Live n8n Iframe</strong> once your local n8n server is running at{" "}
                    <code>{N8N_URL}</code>.
                  </p>
                </div>
              )}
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
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            u.status === "APPROVED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : u.status === "REJECTED"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {u.status}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        {u.email} • Role: {u.role}
                      </div>
                    </div>
                    {u.role !== "ADMIN" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateUserStatus(u.id, "APPROVED")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateUserStatus(u.id, "REJECTED")}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 4 & 6 PLACEHOLDERS */}
          {panel === "review" && (
            <div className="glass p-10 rounded-2xl text-center space-y-2 animate-fade-up">
              <h2 className="text-xl font-bold">Phase 4 — Production &amp; Video Review</h2>
              <p className="text-sm text-zinc-400">
                Side-by-side 9:16 &amp; 16:9 video + thumbnail review and Gemini voiceover rendering will be built in Phase 4.
              </p>
            </div>
          )}

          {panel === "analytics" && (
            <div className="glass p-10 rounded-2xl text-center space-y-2 animate-fade-up">
              <h2 className="text-xl font-bold">Phase 6 — Analytics &amp; Post Audit</h2>
              <p className="text-sm text-zinc-400">
                Basic analytics, 10s/20s skip rates, Caption Check, and unmet search discovery will be built in Phase 6.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Connect Account Modal */}
      {connectModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl glass p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold">Configure {connectModal.displayName}</h3>
            <p className="text-xs text-zinc-400">
              Enter your API credentials. Status turns <strong>Connected</strong> only after the test passes.
            </p>
            <input
              value={formAccountId}
              onChange={(e) => setFormAccountId(e.target.value)}
              placeholder="Account / Page ID"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs"
            />
            <input
              value={formToken}
              onChange={(e) => setFormToken(e.target.value)}
              placeholder="Access Token / API Key"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs"
            />
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleTestAndConnect}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
              >
                Test &amp; Connect
              </button>
              <button
                onClick={() => setConnectModal(null)}
                className="px-4 py-2.5 rounded-xl bg-zinc-800 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
