import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import type { AuthSession, AuthUser } from "@itqaan/shared";

import { api } from "./api";
import { ACCESS_COOKIE, LOGIN_PATH, REFRESH_COOKIE, sessionCookieOptions } from "./config";

/** The visitor's IP and browser, to forward to the API. */
export async function clientDetails() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

/** Stores a new session in httpOnly cookies (Server Actions only). */
export async function storeSession(session: AuthSession) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, session.accessToken, sessionCookieOptions(new Date(session.accessTokenExpiresAt)));
  jar.set(REFRESH_COOKIE, session.refreshToken, sessionCookieOptions(new Date(session.refreshTokenExpiresAt)));
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete({ name: ACCESS_COOKIE, path: "/admin" });
  jar.delete({ name: REFRESH_COOKIE, path: "/admin" });
}

export async function accessToken() {
  return (await cookies()).get(ACCESS_COOKIE)?.value ?? null;
}

/**
 * The signed-in staff member, checked with the API on every request
 * (deduplicated within one render by React's cache). proxy.ts keeps the
 * access token fresh, so a missing or rejected token means "not signed in".
 * This is the dashboard's Data Access Layer entry point.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const token = await accessToken();
  if (!token) return null;
  const result = await api<{ user: AuthUser }>("/auth/me", { accessToken: token });
  return result.ok ? result.data.user : null;
});

/** Use in dashboard pages and layouts: the user, or a redirect to sign in. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect(LOGIN_PATH);
  return user;
}
