"use server";

import { revalidatePath } from "next/cache";

import { changePasswordSchema, updateAccountSchema, type AuthUser } from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";

export type ProfileState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "currentPassword" | "newPassword", string>>;
};

function accountFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: ProfileState["fieldErrors"] = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if ((key === "name" || key === "email" || key === "currentPassword") && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export async function updateAccountAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const token = await accessToken();
  if (!token) return { message: "Your session has ended. Please sign in again." };

  const nameRaw = String(formData.get("name") ?? "").trim();
  const emailRaw = String(formData.get("email") ?? "").trim();
  const body = {
    name: nameRaw || undefined,
    email: emailRaw || undefined,
    currentPassword: String(formData.get("currentPassword") ?? ""),
  };
  const parsed = updateAccountSchema.safeParse(body);
  if (!parsed.success) {
    return { fieldErrors: accountFieldErrors(parsed.error.issues), message: parsed.error.issues[0]?.message };
  }

  const result = await api<{ user: AuthUser }>("/auth/me/account", { method: "PATCH", body: parsed.data, accessToken: token });
  if (!result.ok) return { message: result.error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/profile");
  return { ok: true, message: "Account updated." };
}

export async function changePasswordAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const token = await accessToken();
  if (!token) return { message: "Your session has ended. Please sign in again." };

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    const fieldErrors: ProfileState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "newPassword" && !fieldErrors.newPassword) fieldErrors.newPassword = issue.message;
    }
    return { fieldErrors, message: parsed.error.issues[0]?.message };
  }

  const result = await api("/auth/me/password", { method: "PATCH", body: parsed.data, accessToken: token });
  if (!result.ok) return { message: result.error.message };
  return { ok: true, message: "Password updated." };
}