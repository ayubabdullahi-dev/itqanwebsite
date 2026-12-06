import { pino, type Logger } from "pino";

import type { Env } from "../config/env.js";

export type { Logger };

/** Request headers and fields that must never be written to logs. */
const REDACT = [
  "req.headers.authorization",
  "req.headers.cookie",
  'res.headers["set-cookie"]',
  "*.password",
  "*.passwordHash",
  "*.token",
];

export function createLogger(env: Pick<Env, "LOG_LEVEL" | "NODE_ENV">): Logger {
  return pino({
    level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
    base: { service: "itqaan-api" },
    redact: { paths: REDACT, censor: "[redacted]" },
    // Human-readable logs locally; JSON lines (for log collectors) elsewhere.
    ...(env.NODE_ENV === "development"
      ? { transport: { target: "pino-pretty", options: { translateTime: "SYS:HH:MM:ss", ignore: "pid,hostname,service" } } }
      : {}),
  });
}
