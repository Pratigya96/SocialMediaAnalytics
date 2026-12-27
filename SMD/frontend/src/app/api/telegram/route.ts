import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ telegram: getStore().telegram });
}

export async function POST(req: Request) {
  const { chatId, action, storyId } = (await req.json()) as {
    chatId?: string;
    action?: "CONNECT" | "SIMULATE_APPROVE";
    storyId?: string;
  };
  const store = getStore();

  if (action === "CONNECT") {
    if (!chatId?.trim()) {
      return NextResponse.json({ error: "Telegram Chat ID is required." }, { status: 400 });
    }
    store.telegram.chatId = chatId.trim();
    store.telegram.enabled = true;
    store.telegram.lastApprovalEvent = `Bot connected to chat ${store.telegram.chatId}`;
    return NextResponse.json({ telegram: store.telegram });
  }

  if (action === "SIMULATE_APPROVE") {
    const target = store.stories.find((s) => s.id === (storyId || "s1"));
    if (target) target.status = "APPROVED";
    store.telegram.lastApprovalEvent = `Approved "${target?.heading || "Story"}" via Telegram`;
    return NextResponse.json({ telegram: store.telegram, story: target });
  }

  return NextResponse.json({ telegram: store.telegram });
}
