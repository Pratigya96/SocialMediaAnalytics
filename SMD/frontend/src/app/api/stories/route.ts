import { NextResponse } from "next/server";
import { getStore, type ApprovalStatus } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ stories: getStore().stories, goal: getStore().goal });
}

export async function PATCH(req: Request) {
  const { storyId, status, rejectionReason } = (await req.json()) as {
    storyId: string;
    status: ApprovalStatus;
    rejectionReason?: string;
  };
  const store = getStore();
  const story = store.stories.find((s) => s.id === storyId);
  if (!story) {
    return NextResponse.json({ error: "Story not found" }, { status: 404 });
  }
  story.status = status;
  if (status === "REJECTED") {
    story.rejectionReason = rejectionReason || "No reason provided";
  }
  return NextResponse.json({ story });
}
