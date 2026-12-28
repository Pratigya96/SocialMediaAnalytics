import { NextResponse } from "next/server";
import {
  getSessionCookieOptions,
  signSession,
  verifyPassword,
} from "@/lib/auth";
import { getStore, sanitizeUser } from "@/lib/store";

export async function POST(req: Request) {
  const { email, password } = (await req.json()) as {
    email?: string;
    password?: string;
  };

  if (!email?.trim() || !password) {
    return NextResponse.json(
      { error: "Email / User ID and password are required." },
      { status: 400 }
    );
  }

  const store = getStore();
  const identifier = email.trim().toLowerCase();
  const user = store.users.find(
    (u) => u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  if (user.role !== "ADMIN" && user.status === "PENDING") {
    return NextResponse.json(
      { error: "Your account is still pending Admin approval." },
      { status: 403 }
    );
  }
  if (user.role !== "ADMIN" && user.status === "REJECTED") {
    return NextResponse.json(
      { error: "Your account request was rejected by the Admin." },
      { status: 403 }
    );
  }

  const token = signSession({
    userId: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  });

  const res = NextResponse.json({ user: sanitizeUser(user) });
  res.cookies.set({ ...getSessionCookieOptions(), value: token });
  return res;
}
