import { PrismaClient } from "@prisma/client";

declare global {
  var __prisma: PrismaClient | undefined;
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./prisma/dev.db";
}

export const prisma = globalThis.__prisma ?? new PrismaClient();

if (!globalThis.__prisma) {
  globalThis.__prisma = prisma;
}
