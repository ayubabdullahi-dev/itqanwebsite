import { Router, type Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

import {
  changePasswordSchema,
  loginSchema,
  refreshSchema,
  updateAccountSchema,
  updatePreferencesSchema,
  type ApiErrorBody,
} from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, requireAuth } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { AuthService, ClientMeta } from "./auth.service.js";

const tooMany = (message: string) => ({
  error: { code: "rate_limited", message },
} satisfies ApiErrorBody);

/** The dashboard forwards the visitor's browser details for the session list. */
const meta = (req: Request): ClientMeta => ({ ip: req.ip, userAgent: req.get("user-agent") });

/**
 * /api/auth: sign in, refresh, sign out, current user.
 *
 * Rate limits (in memory; per API instance):
 * - sign-in: 10 attempts per 15 min per client IP + email, on top of the
 *   per-account lock after 5 wrong passwords;
 * - refresh: 60 per 15 min per IP.
 * The dashboard calls the API from its server, so set TRUST_PROXY to make
 * req.ip the visitor's address (from X-Forwarded-For) behind that hop.
 */
export function authRouter({ service, db, env }: { service: AuthService; db: PrismaClient; env: Env }) {
  const router = Router();
  const auth = requireAuth(db, env);

  const loginLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: env.NODE_ENV === "test" ? 1000 : 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "unknown")}|${String(req.body?.email ?? "").trim().toLowerCase()}`,
    message: tooMany("Too many sign-in attempts. Please wait a few minutes and try again."),
  });
  const refreshLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: env.NODE_ENV === "test" ? 1000 : 60,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: tooMany("Too many requests. Please wait a few minutes."),
  });

  const loginSchemas = { body: loginSchema };
  router.post("/login", loginLimiter, validate(loginSchemas), async (req, res) => {
    const { email, password } = validated(res, loginSchemas).body;
    res.set("Cache-Control", "no-store").json(await service.login(email, password, meta(req)));
  });

  const refreshSchemas = { body: refreshSchema };
  router.post("/refresh", refreshLimiter, validate(refreshSchemas), async (req, res) => {
    const { refreshToken } = validated(res, refreshSchemas).body;
    res.set("Cache-Control", "no-store").json(await service.refresh(refreshToken, meta(req)));
  });

  router.post("/logout", refreshLimiter, validate(refreshSchemas), async (_req, res) => {
    await service.logout(validated(res, refreshSchemas).body.refreshToken);
    res.status(204).end();
  });

  router.post("/logout-all", auth, async (_req, res) => {
    await service.logoutEverywhere(currentUser(res).id);
    res.status(204).end();
  });

  router.get("/me", auth, (_req, res) => {
    res.set("Cache-Control", "no-store").json({ user: currentUser(res) });
  });

  const prefSchemas = { body: updatePreferencesSchema };
  router.patch("/me", auth, validate(prefSchemas), async (_req, res) => {
    const user = await service.updatePreferences(currentUser(res).id, validated(res, prefSchemas).body.themePreference);
    res.json({ user });
  });

  const accountSchemas = { body: updateAccountSchema };
  router.patch("/me/account", auth, validate(accountSchemas), async (_req, res) => {
    const body = validated(res, accountSchemas).body;
    const user = await service.updateAccount(currentUser(res).id, body);
    res.json({ user });
  });

  const passwordSchemas = { body: changePasswordSchema };
  router.patch("/me/password", auth, validate(passwordSchemas), async (_req, res) => {
    const { currentPassword, newPassword } = validated(res, passwordSchemas).body;
    await service.changePassword(currentUser(res).id, currentPassword, newPassword);
    res.status(204).end();
  });

  return router;
}
