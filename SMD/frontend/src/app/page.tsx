"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    badge: "Autonomous Video Studio",
    accent: "indigo",
    titleStart: "Turn Live Trends Into ",
    titleHighlight: "Viral Videos",
    description:
      "Connect Instagram, YouTube, and Facebook. Our n8n agents discover top trends, craft high-retention scripts, render 9:16 & 16:9 videos with Gemini voices, and wait for your approval.",
    image:
      "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1000&q=80",
    ctaLabel: "Get Started",
    ctaHref: "/login",
  },
  {
    badge: "Visual n8n Orchestration",
    accent: "emerald",
    titleStart: "Transparent ",
    titleHighlight: "Agent Pipelines",
    description:
      "Every workflow runs inside embedded n8n (A10). Layer your custom prompts on top of locked system defaults and debug executions directly inside your dashboard.",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80",
    ctaLabel: "Open Dashboard",
    ctaHref: "/dashboard",
  },
  {
    badge: "Human-in-the-Loop Approvals",
    accent: "amber",
    titleStart: "Side-by-Side ",
    titleHighlight: "Video & Thumbnail",
    description:
      "Approve story headings, summaries, hooks, and final renders from the browser or Telegram. Agents learn from every rejection so quality compounds every week.",
    image:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=80",
    ctaLabel: "Request Access",
    ctaHref: "/login",
  },
];

const FEATURE_TILES = [
  {
    tag: "01 • Research & Competitors",
    tagClass: "text-indigo-400",
    title: "Top 5 Trends + Competitor Watch",
    description:
      "Compare live Instagram, YouTube, and Facebook trends against your highest-performing videos—plus custom handles and tracked hashtags.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "02 • Viral Script & Hooks",
    tagClass: "text-purple-400",
    title: "Style Learner & Hook Scorer",
    description:
      "Drafts structured Hook, Body, Suspense, and CTA storyboards with fact-checking and automated hook scoring before rendering.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "03 • Multi-Format Studio",
    tagClass: "text-emerald-400",
    title: "9:16 Reels & 16:9 with Gemini Voices",
    description:
      "Supports faceless narrated videos, motion graphics, and AI avatars. Review videos and thumbnails side-by-side before publishing.",
    image:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80",
  },
  {
    tag: "04 • Analytics & Post Audit",
    tagClass: "text-amber-400",
    title: "Unmet Searches & Skip-Rate Audit",
    description:
      "Measures 10s/20s skip rates, caption health, and searches that led viewers to your channel for content you do not yet offer.",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
  },
];

export default function MarketingHomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(localStorage.getItem("smd_logged_in") === "true");
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const active = SLIDES[slideIdx];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800/70">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent"
          >
            SMD
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="text-white hover:text-indigo-400 transition">
              Home
            </Link>
            <Link
              href={isLoggedIn ? "/dashboard" : "/login"}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-lg shadow-indigo-600/25"
            >
              {isLoggedIn ? "Dashboard" : "Login"}
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Image Slider */}
      <section className="relative overflow-hidden border-b border-zinc-800/60 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.16),_transparent_60%)]">
        <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
          <div className="relative rounded-3xl overflow-hidden glass shadow-2xl">
            <div key={slideIdx} className="grid md:grid-cols-2 items-center animate-fade-up">
              <div className="p-8 md:p-12 space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 dot-live" />
                  {active.badge}
                </span>
                <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
                  {active.titleStart}
                  <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    {active.titleHighlight}
                  </span>
                </h1>
                <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
                  {active.description}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href={active.ctaHref}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition shadow-lg shadow-indigo-600/30"
                  >
                    {active.ctaLabel}
                  </Link>
                  <button
                    onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
                    className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 font-semibold text-sm transition"
                  >
                    Next Slide →
                  </button>
                </div>
              </div>
              <div className="h-72 md:h-[420px] p-6 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-purple-950/40">
                <img
                  src={active.image}
                  alt={active.badge}
                  className="rounded-2xl object-cover w-full h-full shadow-2xl border border-white/10"
                />
              </div>
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === slideIdx ? "w-6 bg-indigo-500" : "w-2 bg-zinc-600 hover:bg-zinc-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Large Information Tiles */}
      <section className="max-w-7xl mx-auto px-6 py-16 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">4-Step AI Growth Blueprint</h2>
          <p className="text-zinc-400 text-sm">
            Research → Script → Editing → Analytics, orchestrated transparently by n8n.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {FEATURE_TILES.map((tile) => (
            <article
              key={tile.title}
              className="tile-hover rounded-2xl overflow-hidden glass flex flex-col"
            >
              <img src={tile.image} alt={tile.title} className="h-56 w-full object-cover" />
              <div className="p-7 space-y-2.5">
                <span className={`text-xs font-bold uppercase tracking-wider ${tile.tagClass}`}>
                  {tile.tag}
                </span>
                <h3 className="text-2xl font-bold">{tile.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{tile.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-950 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
          <div className="flex items-center gap-3">
            <span className="text-lg font-black text-white">SMD</span>
            <span>• Social Media Dashboard &amp; Analytics</span>
          </div>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-zinc-300">Home</Link>
            <Link href="/login" className="hover:text-zinc-300">Login</Link>
            <Link href="/dashboard" className="hover:text-zinc-300">Dashboard</Link>
          </div>
          <div>© 2026 SMD. Powered by n8n &amp; Gemini.</div>
        </div>
      </footer>
    </div>
  );
}
