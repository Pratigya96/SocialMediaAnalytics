import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ analytics: getStore().analytics });
}

export async function POST(req: Request) {
  const { query } = (await req.json()) as { query: string };
  const store = getStore();
  const item = store.analytics.unmetSearches.find((u) => u.query === query);
  if (!item) {
    return NextResponse.json({ error: "Query not found" }, { status: 404 });
  }
  item.queued = true;
  store.trends.unshift({
    id: `t-unmet-${Date.now()}`,
    platform: "YOUTUBE",
    title: item.query,
    description: `Queued from Unmet Search Demand (${item.volume})`,
    growthLabel: "Unmet Demand",
    sourceRef: "unmet-search",
  });
  return NextResponse.json({ unmet: item, analytics: store.analytics });
}
