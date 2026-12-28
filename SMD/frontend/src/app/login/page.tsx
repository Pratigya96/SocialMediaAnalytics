"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      if (mode === "up") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: username || email.split("@")[0], email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Sign-up failed");
        setMessage({
          type: "ok",
          text: "Sign-up submitted! Your account is pending Admin approval inside the Admin Dashboard.",
        });
        setPassword("");
      } else {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Sign-in failed");
        localStorage.setItem("smd_logged_in", "true");
        localStorage.setItem("smd_user", data.user.email);
        router.push("/dashboard");
      }
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.22),_#06060a_65%)]">
      <div className="w-full max-w-md rounded-3xl glass p-8 shadow-2xl space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="text-3xl font-black tracking-tighter bg-gradient-to-r from-white to-indigo-400 bg-clip-text text-transparent"
          >
            SMD
          </Link>
          <h1 className="text-xl font-semibold">
            {mode === "in" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-xs text-zinc-400">
            {mode === "in"
              ? "Sign in to access your Social Media Command Center"
              : "Multi-user SaaS: new accounts require Admin approval"}
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => { setMode("in"); setMessage(null); }}
            className={`py-2 rounded-lg transition ${
              mode === "in" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("up"); setMessage(null); }}
            className={`py-2 rounded-lg transition ${
              mode === "up" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "up" && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="your_handle"
                className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm transition"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">User ID / Email</label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creator@brand.com"
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm transition"
            />
          </div>

          {message && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                message.type === "ok"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 font-semibold text-sm transition shadow-lg shadow-indigo-600/25"
          >
            {loading ? "Please wait..." : mode === "in" ? "Sign In →" : "Request Access →"}
          </button>
        </form>

        <div className="text-center text-xs text-zinc-500">
          <Link href="/" className="hover:text-zinc-300 transition">
            ← Back to Marketing Home
          </Link>
        </div>
      </div>
    </div>
  );
}
