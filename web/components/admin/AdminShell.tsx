"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";

import type { AuthUser } from "@itqaan/shared";

import { logoutAction, saveThemePreferenceAction } from "@/app/admin/actions";
import BrandLogo from "@/components/brand/BrandLogo";
import { ThemeToggleButton } from "@/components/theme/ThemeToggle";
import { navForRole } from "@/lib/admin/nav";
import { setThemePreference, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

const toServer = (p: ThemePreference) => p.toUpperCase() as AuthUser["themePreference"];
const SYNC_KEY = "itqaan-theme-synced";

/**
 * Dashboard chrome: sidebar navigation, top bar with theme switch and the
 * signed-in user, and a slide-in menu on small screens. Styled only with the
 * shared design tokens, so it follows the brand colours and light/dark mode.
 */
export default function AdminShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Once per browser session, apply the theme saved on the account.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SYNC_KEY) === user.id) return;
      sessionStorage.setItem(SYNC_KEY, user.id);
    } catch {
      return;
    }
    setThemePreference(user.themePreference.toLowerCase() as ThemePreference);
  }, [user.id, user.themePreference]);

  const sidebar = (
    <nav aria-label="Dashboard" className="flex h-full flex-col gap-6 overflow-y-auto px-4 py-5">
      <Link href="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-ring">
        <BrandLogo />
        <span className="mt-1 block pl-12 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Admin
        </span>
      </Link>
      {navForRole(user.role).map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{group.label}</p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map(({ label, href, icon: Icon, phase }) => {
              const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
              const base = "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition";
              return (
                <li key={href}>
                  {phase ? (
                    <span aria-disabled className={cn(base, "cursor-default text-foreground/45")}>
                      <Icon aria-hidden className="size-4 shrink-0" />
                      <span className="flex-1">{label}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">Soon</span>
                    </span>
                  ) : (
                    <Link
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        base,
                        "focus-visible:outline-2 focus-visible:outline-ring",
                        active ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/80 hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon aria-hidden className="size-4 shrink-0" />
                      {label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-surface-subtle text-foreground">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-sidebar lg:block">{sidebar}</aside>

      {/* Mobile slide-in menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/40" onClick={() => setMenuOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-border bg-sidebar shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex size-10 items-center justify-center rounded-xl ring-1 ring-border transition hover:bg-muted lg:hidden"
          >
            {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>

          <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggleButton className="size-10" onChange={(p) => void saveThemePreferenceAction(toServer(p))} />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.role === "ADMIN" ? "Administrator" : "Editor"}</p>
            </div>
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
            >
              {user.name
                .split(/\s+/)
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-foreground/80 ring-1 ring-border transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <LogOut aria-hidden className="size-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </header>

        <main id="admin-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
