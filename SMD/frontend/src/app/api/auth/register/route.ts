import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  const { username, email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email / User ID is required" }, { status: 400 });
  }
  const store = getStore();
  const cleanUsername = (username || email.split("@")[0]).trim();
  const newUser = {
    id: `u-${Date.now()}`,
    username: cleanUsername,
    email: email.trim(),
    role: "USER" as const,
    status: "PENDING" as const,
    createdAt: new Date().toISOString(),
  };
  store.users.unshift(newUser);
  return NextResponse.json({ user: newUser }, { status: 201 });
}
