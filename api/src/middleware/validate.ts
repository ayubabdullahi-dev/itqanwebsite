import type { RequestHandler, Response } from "express";
import type { z } from "zod";

type Schemas = {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
};

type Validated<S extends Schemas> = {
  [K in keyof S]: S[K] extends z.ZodType ? z.output<S[K]> : never;
};

/**
 * Validates the request with Zod schemas (shared with the dashboard via
 * @itqaan/shared). Invalid input becomes a 400 `validation_error` with
 * field-level details (see the error handler). Parsed values are stored on
 * `res.locals.validated`; read them with `validated(res)`. The parsed body
 * also replaces `req.body`, so unknown fields stripped by the schema are gone.
 */
export function validate<S extends Schemas>(schemas: S): RequestHandler {
  return (req, res, next) => {
    const out: Record<string, unknown> = {};
    if (schemas.params) out.params = schemas.params.parse(req.params);
    if (schemas.query) out.query = schemas.query.parse(req.query);
    if (schemas.body) req.body = out.body = schemas.body.parse(req.body);
    res.locals.validated = out;
    next();
  };
}

export function validated<S extends Schemas>(res: Response, _schemas?: S): Validated<S> {
  return res.locals.validated as Validated<S>;
}
