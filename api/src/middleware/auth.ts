import type { RequestHandler, Response } from "express";

import type { AuthUser, Role } from "@itqaan/shared";

import { toAuthUser } from "../auth/auth.service.js";
import { InvalidTokenError, verifyAccessToken } from "../auth/tokens.js";
import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";

/**
 * Requires `Authorization: Bearer <access token>`. Besides verifying the JWT,
 * it loads the user on every request, so deactivation, role changes and
 * "sign out everywhere" (tokenVersion) take effect immediately rather than
 * when the token expires. The current user is available via `currentUser(res)`.
 */
export function requireAuth(db: PrismaClient, env: Pick<Env, "JWT_SECRET">): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (!token) throw HttpError.unauthorized();

    let claims;
    try {
      claims = await verifyAccessToken(token, env.JWT_SECRET);
    } catch (error) {
      if (error instanceof InvalidTokenError && error.reason === "expired") {
        throw new HttpError(401, "token_expired", "Your session has expired");
      }
      throw new HttpError(401, "invalid_token", "Invalid access token");
    }

    const user = await db.user.findUnique({ where: { id: claims.sub } });
    if (!user || !user.isActive || user.tokenVersion !== claims.tv) {
      throw new HttpError(401, "invalid_token", "Your session is no longer valid");
    }
    res.locals.user = toAuthUser(user);
    next();
  };
}

/** Use after requireAuth. Roles come from the database, not the token. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) throw HttpError.forbidden();
    next();
  };
}

export function currentUser(res: Response): AuthUser {
  const user = res.locals.user as AuthUser | undefined;
  if (!user) throw HttpError.unauthorized();
  return user;
}
