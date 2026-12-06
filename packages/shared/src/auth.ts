import { z } from "zod";

export const ROLES = ["ADMIN", "EDITOR"] as const;
export type Role = (typeof ROLES)[number];

export const THEME_PREFERENCES = ["LIGHT", "DARK", "SYSTEM"] as const;
export type ThemePreferenceValue = (typeof THEME_PREFERENCES)[number];

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")).pipe(z.string().max(254));

/** Staff password policy: long passphrases over complexity rules (NIST 800-63B). */
export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(128, "Use at most 128 characters");

/** POST /api/auth/login. The password is only checked for presence here (policy applies when setting one). */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(128),
});
export type LoginInput = z.input<typeof loginSchema>;

/** POST /api/auth/refresh and /api/auth/logout */
export const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(200),
});

/** PATCH /api/auth/me */
export const updatePreferencesSchema = z.object({
  themePreference: z.enum(THEME_PREFERENCES),
});

/** The signed-in staff member, as returned by the API (never includes secrets). */
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  themePreference: ThemePreferenceValue;
  lastLoginAt: string | null;
};

/** Returned by login and refresh. The dashboard stores both tokens in httpOnly cookies. */
export type AuthSession = {
  user: AuthUser;
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};
