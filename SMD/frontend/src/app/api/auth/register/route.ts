import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { getStore, sanitizeUser } from "@/lib/store";

export async function POST(req: Request) {
  const { username, email, password } = (await req.json()) as {
    username?: string;
    email?: string;
    password?: string;
  };

  if (!email?.trim() || !password) {
    return NextResponse.json(
      { error: "Email / User ID and password are required." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const store = getStore();
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = (username || cleanEmail.split("@")[0]).trim();

  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const newUser = {
    id: `u-${Date.now()}`,
    username: cleanUsername,
    email: cleanEmail,
    passwordHash: hashPassword(password),
    role: "USER" as const,
    status: "PENDING" as const,
    createdAt: new Date().toISOString(),
  };

  store.users.unshift(newUser);
  return NextResponse.json({ user: sanitizeUser(newUser) }, { status: 201 });
}
