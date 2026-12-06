import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

import type { ApiErrorBody } from "@itqaan/shared";

import { HttpError } from "../lib/http-error.js";

const send = (res: Parameters<RequestHandler>[1], status: number, error: ApiErrorBody["error"]) => {
  res.status(status).json({ error } satisfies ApiErrorBody);
};

/** Unmatched routes → 404 JSON (never Express's HTML page). */
export const notFound: RequestHandler = (req, res) => {
  send(res, 404, { code: "not_found", message: `No route for ${req.method} ${req.path}` });
};

/** Body-parser errors carry a `type` and an HTTP `status`. */
type ParserError = Error & { type?: string; status?: number };

/**
 * Turns every thrown or rejected error into a consistent ApiErrorBody.
 * Express 5 forwards rejected promises from async routes here automatically.
 * Unexpected errors are logged with the request and answered with a generic
 * 500, so stack traces and internals never reach clients.
 */
export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return send(res, err.status, {
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return send(res, 400, {
      code: "validation_error",
      message: "Some fields are missing or invalid",
      details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  const parser = err as ParserError;
  if (parser?.type === "entity.parse.failed") {
    return send(res, 400, { code: "invalid_json", message: "The request body is not valid JSON" });
  }
  if (parser?.type === "entity.too.large") {
    return send(res, 413, { code: "payload_too_large", message: "The request body is too large" });
  }
  if (parser?.type === "encoding.unsupported" || parser?.type === "charset.unsupported") {
    return send(res, 415, { code: "unsupported_media_type", message: "Unsupported request encoding" });
  }

  // Standard HTTP errors from Express components (e.g. the static file server's
  // 404 for a missing media file) keep their 4xx status.
  const status = typeof parser?.status === "number" ? parser.status : undefined;
  if (status && status >= 400 && status < 500) {
    return send(res, status, {
      code: status === 404 ? "not_found" : "bad_request",
      message: status === 404 ? "Not found" : "The request could not be processed",
    });
  }

  req.log?.error({ err }, "Unhandled error");
  send(res, 500, { code: "internal_error", message: "Something went wrong. Please try again." });
};
