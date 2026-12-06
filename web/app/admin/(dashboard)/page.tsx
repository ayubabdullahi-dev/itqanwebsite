import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { logoutEverywhereAction } from "@/app/admin/actions";
import { navForRole } from "@/lib/admin/nav";
import { requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Overview" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default async function OverviewPage() {
  const user = await requireUser();
  const modules = navForRole(user.role).flatMap((group) => group.items.filter((item) => item.phase));

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome, {user.name.split(" ")[0]}</h1>
      <p className="mt-1.5 text-muted-foreground">
        Signed in as {user.email} · {user.role === "ADMIN" ? "Administrator" : "Editor"}
      </p>

      <section aria-labelledby="modules-heading" className="mt-8">
        <h2 id="modules-heading" className="text-lg font-semibold">
          Content management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">These sections are being built and will appear in the menu as each one is ready.</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map(({ label, description, icon: Icon, phase }) => (
            <li key={label} className="rounded-2xl bg-card p-5 ring-1 ring-border">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">Phase {phase}</span>
              </div>
              <h3 className="mt-4 font-semibold">{label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="security-heading" className="mt-8 rounded-2xl bg-card p-6 ring-1 ring-border">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/12 text-success">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <div>
              <h2 id="security-heading" className="font-semibold">
                Account security
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {user.lastLoginAt ? `Last sign-in: ${dateFormat.format(new Date(user.lastLoginAt))}.` : "First sign-in."} Signed in on a shared
                or lost device? Sign out everywhere.
              </p>
            </div>
          </div>
          <form action={logoutEverywhereAction}>
            <button
              type="submit"
              className="h-10 rounded-xl px-4 text-sm font-semibold text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Sign out of all devices
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
