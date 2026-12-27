import { NextResponse } from "next/server";
import { getStore, type ApprovalStatus } from "@/lib/store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    videos: store.videos,
    schedule: store.schedule,
    collections: store.collections,
  });
}

export async function PATCH(req: Request) {
  const { videoId, status, rejectionComment } = (await req.json()) as {
    videoId: string;
    status: ApprovalStatus;
    rejectionComment?: string;
  };
  const store = getStore();
  const video = store.videos.find((v) => v.id === videoId);
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  video.status = status;
  if (status === "APPROVED") {
    video.publishedAt = new Date().toISOString();
    video.rejectionComment = undefined;
  } else if (status === "REJECTED") {
    video.rejectionComment = rejectionComment || "Feedback requested";
  }
  return NextResponse.json({ video });
}
