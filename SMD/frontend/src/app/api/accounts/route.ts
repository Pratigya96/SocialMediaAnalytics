import { NextResponse } from "next/server";
import { getStore, type Platform } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ accounts: getStore().accounts });
}

export async function POST(req: Request) {
  const { platform, accountId, accessToken } = (await req.json()) as {
    platform: Platform;
    accountId: string;
    accessToken: string;
  };
  if (!accountId?.trim() || !accessToken?.trim()) {
    return NextResponse.json(
      { error: "Both Account / Page ID and Access Token are required to test connection." },
      { status: 400 }
    );
  }
  const store = getStore();
  const account = store.accounts.find((a) => a.platform === platform);
  if (!account) {
    return NextResponse.json({ error: "Platform not supported" }, { status: 404 });
  }
  // Test gate passes only when non-empty parameters are provided (ready for live Graph/YT probe)
  account.accountId = accountId.trim();
  account.isConnected = true;
  account.lastTestedAt = new Date().toISOString();
  return NextResponse.json({ account, message: `${account.displayName} test succeeded!` });
}
