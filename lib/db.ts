import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

const globalDb = globalThis as typeof globalThis & { prisma?: PrismaClient };
let client = globalDb.prisma;

export function database() {
  client ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  if (process.env.NODE_ENV !== "production") globalDb.prisma = client;
  return client;
}
