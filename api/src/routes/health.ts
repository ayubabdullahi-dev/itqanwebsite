import { Router } from "express";

import type { DatabaseStatus, HealthResponse } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { DatabaseProbe } from "../lib/prisma.js";

const DB_TIMEOUT_MS = 3000;

async function checkDatabase(db: DatabaseProbe | null): Promise<DatabaseStatus> {
  if (!db) return "not_configured";
  try {
    await Promise.race([
      db.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), DB_TIMEOUT_MS).unref()),
    ]);
    return "up";
  } catch {
    return "down";
  }
}

/**
 * GET /api/health: liveness and database readiness for monitoring and the
 * hosting platform. 200 when healthy (or no database configured yet, so local
 * development works), 503 when the database is configured but unreachable.
 */
export function healthRouter({ env, db, version }: { env: Env; db: DatabaseProbe | null; version: string }) {
  const router = Router();
  router.get("/health", async (_req, res) => {
    const database = await checkDatabase(db);
    const body: HealthResponse = {
      status: database === "down" ? "degraded" : "ok",
      service: "itqaan-api",
      version,
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database,
    };
    res.set("Cache-Control", "no-store").status(database === "down" ? 503 : 200).json(body);
  });
  return router;
}
