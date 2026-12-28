/**
 * Prisma Database Seed Script for Social Media Dashboard (SMD)
 *
 * Run after setting DATABASE_URL in SMD/frontend/.env and generating the Prisma client:
 *   npx tsx prisma/seed.ts
 */
import crypto from "node:crypto";

type PrismaDelegate = {
  upsert: (args: Record<string, unknown>) => Promise<{ id: string }>;
  create: (args: Record<string, unknown>) => Promise<unknown>;
};

type PrismaClientLike = {
  user: PrismaDelegate;
  goal: PrismaDelegate;
  agentConfig: PrismaDelegate;
  $disconnect: () => Promise<void>;
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pkg = require("@prisma/client") as { PrismaClient?: new () => PrismaClientLike };
  if (!pkg.PrismaClient) {
    throw new Error(
      "PrismaClient not generated yet. Set DATABASE_URL in .env and run Prisma generate / contract emit first."
    );
  }
  const prisma = new pkg.PrismaClient();

  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@smd.local";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@12345";

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        username: "admin",
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        role: "ADMIN",
        status: "APPROVED",
      },
    });

    await prisma.goal.create({
      data: {
        userId: admin.id,
        targetViews: 1000000,
        timeframeDays: 7,
        currentViews: 420500,
        status: "ACTIVE",
      },
    });

    const defaultAgents = [
      {
        agentKey: "trend",
        workflowOrder: 1,
        systemPrompt:
          "Fetch Top 5 trending topics per core platform (IG, YT, FB) and cross-check user-added handles & hashtags.",
        customPrompt: "Focus on AI automation, creator tools, and workflow efficiency.",
      },
      {
        agentKey: "account",
        workflowOrder: 2,
        systemPrompt:
          "Compare trends against linked account categories and top videos ranked by engagement, retention, and 10s/20s skip rate.",
        customPrompt: "Prioritize topics matching videos with >65% 10s retention.",
      },
      {
        agentKey: "creation",
        workflowOrder: 3,
        systemPrompt:
          "Draft 3 story summaries with Hook, Body, Suspense, and Closing CTA. Never repeat rejected story angles.",
        customPrompt: "Keep hooks under 3 seconds. Use Gemini Studio voiceover.",
      },
    ];

    for (const ag of defaultAgents) {
      await prisma.agentConfig.upsert({
        where: { userId_agentKey: { userId: admin.id, agentKey: ag.agentKey } },
        update: {},
        create: {
          userId: admin.id,
          ...ag,
        },
      });
    }

    console.log("Seeded SMD PostgreSQL database successfully.");
    console.log(`Admin login -> ${adminEmail} / ${adminPassword}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
