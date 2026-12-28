/**
 * Singleton Prisma / PostgreSQL client wrapper.
 *
 * Your PC already has `postgresql-x64-19` running locally.
 * To activate real PostgreSQL persistence:
 *   1. Copy SMD/env/.env.example -> SMD/frontend/.env and set DATABASE_URL
 *      (e.g. postgresql://postgres:<YOUR_PASSWORD>@localhost:5432/smd?schema=public)
 *   2. Run Prisma migrations using either:
 *      - Prisma 7 CLI: npx prisma7 migrate dev --name init && npx prisma7 generate
 *      - Prisma 8 CLI: npx prisma contract emit
 *   3. Run: npx tsx prisma/seed.ts
 */

declare global {
  // eslint-disable-next-line no-var
  var __smdPrisma: unknown;
}

export function getPrismaClient(): unknown | null {
  if (!process.env.DATABASE_URL) return null;
  if (global.__smdPrisma) return global.__smdPrisma;
  try {
    // Dynamic load avoids breaking TypeScript builds before client generation
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require("@prisma/client") as { PrismaClient?: new () => unknown };
    if (!pkg.PrismaClient) return null;
    global.__smdPrisma = new pkg.PrismaClient();
    return global.__smdPrisma;
  } catch {
    return null;
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && getPrismaClient());
}
