"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { loginSchema, updatePreferencesSchema, type AuthSession, type ThemePreferenceValue } from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { LOGIN_PATH, REFRESH_COOKIE, safeAdminRedirect } from "@/lib/admin/config";
import { accessToken, clearSession, clientDetails, storeSession } from "@/lib/admin/session";

export type LoginState = {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password", string>>;
  email?: string;
};

/**
 * Sign in. Server Actions are protected against cross-site requests by
 * Next.js (Origin check); the API applies rate limits and account locks.
 */
export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") ?? "" });
  if (!parsed.success) {
    const fieldErrors: LoginState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "email" || key === "password") && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { fieldErrors, email };
  }

  const result = await api<AuthSession>("/auth/login", {
    method: "POST",
    body: parsed.data,
    forward: await clientDetails(),
  });
  if (!result.ok) return { error: result.error.message, email };

  await storeSession(result.data);
  redirect(safeAdminRedirect(String(formData.get("next") ?? "")));
}

export async function logoutAction() {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refreshToken) await api("/auth/logout", { method: "POST", body: { refreshToken } });
  await clearSession();
  redirect(LOGIN_PATH);
}

/** Ends every session of the signed-in user (all browsers and devices). */
export async function logoutEverywhereAction() {
  const token = await accessToken();
  if (token) await api("/auth/logout-all", { method: "POST", accessToken: token });
  await clearSession();
  redirect(LOGIN_PATH);
}

/** Remembers the dashboard theme on the account, so it follows the user across devices. */
export async function saveThemePreferenceAction(preference: ThemePreferenceValue) {
  const token = await accessToken();
  const parsed = updatePreferencesSchema.safeParse({ themePreference: preference });
  if (!token || !parsed.success) return;
  await api("/auth/me", { method: "PATCH", body: parsed.data, accessToken: token });
}
