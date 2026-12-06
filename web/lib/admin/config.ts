/**
 * Admin dashboard session settings, shared by proxy.ts and server code.
 *
 * The API's access and refresh tokens live in httpOnly cookies scoped to
 * /admin, so browser JavaScript can never read them and they are never sent
 * with public-website requests.
 */
export const ACCESS_COOKIE = "itqaan_at";
export const REFRESH_COOKIE = "itqaan_rt";
export const ADMIN_PATH = "/admin";
export const LOGIN_PATH = "/admin/login";

/** Where the dashboard's server reaches the Express API (never exposed to browsers). */
export function apiBaseUrl(): string {
  const url = process.env.API_URL;
  if (url) return url.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") throw new Error("API_URL is not set");
  return "http://localhost:4000";
}

export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: ADMIN_PATH,
    expires,
  };
}

/**
 * Only same-site dashboard paths are accepted as a post-login destination,
 * so the login page can't be used to redirect people to another website.
 */
export function safeAdminRedirect(next: string | null | undefined): string {
  if (!next || !next.startsWith(`${ADMIN_PATH}`) || next.startsWith("//") || next.includes("\\")) return ADMIN_PATH;
  if (next === LOGIN_PATH || next.startsWith(`${LOGIN_PATH}?`)) return ADMIN_PATH;
  return next;
}

/** Reads a JWT's `exp` without verifying it (the API verifies); used only to decide when to refresh. */
export function tokenExpiresSoon(token: string, marginSeconds = 30): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp !== "number" || payload.exp * 1000 - Date.now() < marginSeconds * 1000;
  } catch {
    return true;
  }
}
