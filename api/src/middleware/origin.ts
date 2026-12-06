import cors from "cors";
import type { RequestHandler } from "express";

import { HttpError } from "../lib/http-error.js";

/**
 * Browser access control. Requests from an Origin that is not on the
 * allow-list are rejected outright (403), not just left without CORS headers,
 * so a page on another site can't trigger actions even with "simple" requests.
 * Requests without an Origin header (server-to-server calls from the Next.js
 * website and dashboard, health checks, curl) are allowed through.
 */
export function originGuard(allowed: readonly string[]): RequestHandler[] {
  const allowList = new Set(allowed);
  const guard: RequestHandler = (req, _res, next) => {
    const origin = req.headers.origin;
    if (origin && !allowList.has(origin)) {
      return next(new HttpError(403, "origin_not_allowed", "This origin is not allowed to use the API"));
    }
    next();
  };
  return [
    guard,
    cors({
      origin: (origin, cb) => cb(null, !origin || allowList.has(origin)),
      credentials: true,
      maxAge: 600,
    }),
  ];
}
