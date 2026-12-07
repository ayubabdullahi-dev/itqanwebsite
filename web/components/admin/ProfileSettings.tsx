"use client";

import { useActionState } from "react";

import type { AuthUser } from "@itqaan/shared";

import { changePasswordAction, updateAccountAction, type ProfileState } from "@/app/admin/profile/actions";

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm shadow-sm outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25";

export default function ProfileSettings({ user }: { user: AuthUser }) {
  const [accountState, accountAction, accountPending] = useActionState(updateAccountAction, {} as ProfileState);
  const [passwordState, passwordAction, passwordPending] = useActionState(changePasswordAction, {} as ProfileState);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl bg-card p-6 ring-1 ring-border">
        <h2 className="text-lg font-semibold">Account details</h2>
        <p className="mt-1 text-sm text-muted-foreground">Update your name or sign-in email. Your current password is required.</p>
        {accountState.message && (
          <p role={accountState.ok ? "status" : "alert"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${accountState.ok ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive"}`}>
            {accountState.message}
          </p>
        )}
        <form action={accountAction} className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-name" className="text-sm font-medium">
              Full name
            </label>
            <input id="profile-name" name="name" type="text" defaultValue={user.name} autoComplete="name" className={fieldClass} />
            {accountState.fieldErrors?.name && <p className="mt-1 text-xs text-destructive">{accountState.fieldErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="profile-email" className="text-sm font-medium">
              Email
            </label>
            <input id="profile-email" name="email" type="email" defaultValue={user.email} autoComplete="email" className={fieldClass} />
            {accountState.fieldErrors?.email && <p className="mt-1 text-xs text-destructive">{accountState.fieldErrors.email}</p>}
          </div>
          <div>
            <label htmlFor="profile-current-account" className="text-sm font-medium">
              Current password
            </label>
            <input id="profile-current-account" name="currentPassword" type="password" autoComplete="current-password" required className={fieldClass} />
            {accountState.fieldErrors?.currentPassword && <p className="mt-1 text-xs text-destructive">{accountState.fieldErrors.currentPassword}</p>}
          </div>
          <button
            type="submit"
            disabled={accountPending}
            className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60"
          >
            {accountPending ? "Saving…" : "Save account"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl bg-card p-6 ring-1 ring-border">
        <h2 className="text-lg font-semibold">Password</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose a new passphrase (at least 12 characters). You will stay signed in on this device.</p>
        {passwordState.message && (
          <p role={passwordState.ok ? "status" : "alert"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${passwordState.ok ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive"}`}>
            {passwordState.message}
          </p>
        )}
        <form action={passwordAction} className="mt-5 space-y-4">
          <div>
            <label htmlFor="profile-current-password" className="text-sm font-medium">
              Current password
            </label>
            <input id="profile-current-password" name="currentPassword" type="password" autoComplete="current-password" required className={fieldClass} />
          </div>
          <div>
            <label htmlFor="profile-new-password" className="text-sm font-medium">
              New password
            </label>
            <input id="profile-new-password" name="newPassword" type="password" autoComplete="new-password" required className={fieldClass} />
            {passwordState.fieldErrors?.newPassword && <p className="mt-1 text-xs text-destructive">{passwordState.fieldErrors.newPassword}</p>}
          </div>
          <button
            type="submit"
            disabled={passwordPending}
            className="h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
          >
            {passwordPending ? "Updating…" : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}