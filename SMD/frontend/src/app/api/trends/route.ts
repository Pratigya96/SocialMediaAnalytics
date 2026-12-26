import { NextResponse } from "next/server";
import { getStore, type Platform } from "@/lib/store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    trends: store.trends,
    hashtags: store.hashtags,
    competitors: store.competitors,
  });
}

export async function POST(req: Request) {
  const { type, value, platform } = (await req.json()) as {
    type: "reference" | "hashtag";
    value: string;
    platform?: Platform;
  };
  const clean = value?.trim();
  if (!clean) {
    return NextResponse.json({ error: "Value is required" }, { status: 400 });
  }
  const store = getStore();

  if (type === "hashtag") {
    const tag = clean.replace(/^#/, "");
    const item = { tag, views: "Tracking" };
    store.hashtags.push(item);
    return NextResponse.json({ hashtag: item }, { status: 201 });
  }

  const trend = {
    id: `t-${Date.now()}`,
    platform: platform || "INSTAGRAM",
    title: clean,
    description: "Custom reference queued for n8n Trend Agent",
    growthLabel: "Custom",
    sourceRef: clean,
  };
  store.trends.unshift(trend);
  return NextResponse.json({ trend }, { status: 201 });
}
