import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";

export { PrismaClient };

/**
 * Prisma client for Neon PostgreSQL. Prisma 7 talks to the database through a
 * driver adapter; `@prisma/adapter-pg` uses node-postgres over TCP, which suits
 * a long-running Express server (Neon's pooled connection string works too).
 */
export function createPrisma(connectionString: string, { poolMax }: { poolMax?: number } = {}): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, ...(poolMax ? { max: poolMax } : {}) }) });
}

/** The small slice of the client the health check needs (easy to fake in tests). */
export type DatabaseProbe = Pick<PrismaClient, "$queryRaw">;
