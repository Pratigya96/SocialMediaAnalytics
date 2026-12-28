import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getStore, sanitizeUser, type ApprovalStatus } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin only" }, { status: 403 });
  }
  return NextResponse.json({ users: getStore().users.map(sanitizeUser) });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden — Admin only" }, { status: 403 });
  }

  const { userId, status } = (await req.json()) as {
    userId: string;
    status: ApprovalStatus;
  };
  const store = getStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  user.status = status;
  return NextResponse.json({ user: sanitizeUser(user) });
}
