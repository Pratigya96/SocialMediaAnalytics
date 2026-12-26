import { NextResponse } from "next/server";
import { getStore, type ApprovalStatus } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ users: getStore().users });
}

export async function PATCH(req: Request) {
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
  return NextResponse.json({ user });
}
