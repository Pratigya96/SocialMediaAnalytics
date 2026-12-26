import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ agents: getStore().agents });
}

export async function PATCH(req: Request) {
  const { agentKey, customPrompt } = (await req.json()) as {
    agentKey: "trend" | "account" | "creation";
    customPrompt: string;
  };
  const store = getStore();
  const agent = store.agents.find((a) => a.agentKey === agentKey);
  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }
  agent.customPrompt = customPrompt ?? "";
  return NextResponse.json({ agent });
}
