import { existsSync } from "node:fs";

import { createApp } from "./app.js";
import { EnvError, loadEnv } from "./config/env.js";
import { createLogger } from "./lib/logger.js";
import { createPrisma } from "./lib/prisma.js";

// Local development: read api/.env with Node's built-in loader (variables
// already set by the hosting platform always take precedence).
if (existsSync(".env")) process.loadEnvFile(".env");

let env;
try {
  env = loadEnv();
} catch (error) {
  if (error instanceof EnvError) {
    console.error(error.message);
    process.exit(1);
  }
  throw error;
}

const logger = createLogger(env);
const prisma = env.DATABASE_URL ? createPrisma(env.DATABASE_URL, { poolMax: env.DATABASE_POOL_MAX }) : null;
if (!prisma) logger.warn("DATABASE_URL is not set: running without a database (health reports not_configured)");

const app = createApp({ env, logger, db: prisma });

const server = app.listen(env.PORT, env.HOST, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV, origins: env.CORS_ORIGINS }, "ITQAAN API listening");
});
server.on("error", (error) => {
  logger.fatal({ err: error }, "Server failed to start");
  process.exit(1);
});

// Graceful shutdown: stop accepting connections, finish in-flight requests,
// close the database pool, then exit. Force-exit if it takes too long.
let shuttingDown = false;
function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Shutting down");
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await prisma?.$disconnect();
    process.exit(0);
  });
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
});
