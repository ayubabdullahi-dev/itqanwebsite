"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PanelLeft, PanelLeftClose, X } from "lucide-react";

import type { AuthUser } from "@itqaan/shared";

import { saveThemePreferenceAction } from "@/app/admin/actions";
import UserMenu from "@/components/admin/UserMenu";
import BrandLogo, { BrandMark } from "@/components/brand/BrandLogo";
import { ThemeToggleButton } from "@/components/theme/ThemeToggle";
import { navForRole } from "@/lib/admin/nav";
import { setThemePreference, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

const toServer = (p: ThemePreference) => p.toUpperCase() as AuthUser["themePreference"];
const SYNC_KEY = "itqaan-theme-synced";
const SIDEBAR_KEY = "itqaan-admin-sidebar-collapsed";

/**
 * Dashboard chrome: collapsible sidebar, top bar, mobile slide-in menu.
 */
export default function AdminShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SYNC_KEY) === user.id) return;
      sessionStorage.setItem(SYNC_KEY, user.id);
    } catch {
      return;
    }
    setThemePreference(user.themePreference.toLowerCase() as ThemePreference);
  }, [user.id, user.themePreference]);

  useEffect(() => {
    try {
      setSidebarCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((value) => {
      const next = !value;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const collapsed = sidebarCollapsed;

  const sidebar = (
    <nav
      aria-label="Dashboard"
      className={cn("flex h-full flex-col gap-6 overflow-x-hidden overflow-y-auto py-5 transition-[padding]", collapsed ? "px-2" : "px-4")}
    >
      <Link
        href="/admin"
        onClick={() => setMenuOpen(false)}
        className={cn("rounded-lg focus-visible:outline-2 focus-visible:outline-ring", collapsed ? "flex justify-center px-0" : "px-2")}
        title={collapsed ? "Itqaan Admin" : undefined}
      >
        {collapsed ? <BrandMark size="md" /> : <BrandLogo />}
        {!collapsed && (
          <span className="mt-1 block pl-12 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin</span>
        )}
      </Link>
      {navForRole(user.role).map((group) => (
        <div key={group.label}>
          {!collapsed && (
            <p className="px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{group.label}</p>
          )}
          {collapsed && <div className="mx-1 h-px bg-border" aria-hidden />}
          <ul className={cn("space-y-0.5", collapsed ? "mt-1" : "mt-2")}>
            {group.items.map(({ label, href, icon: Icon, phase }) => {
              const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
              const base = cn(
                "flex items-center rounded-xl text-sm font-medium transition",
                collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2"
              );
              return (
                <li key={href}>
                  {phase ? (
                    <span
                      aria-disabled
                      title={collapsed ? `${label} (Soon)` : undefined}
                      className={cn(base, "cursor-default text-foreground/45")}
                    >
                      <Icon aria-hidden className="size-4 shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1">{label}</span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">Soon</span>
                        </>
                      )}
                    </span>
                  ) : (
                    <Link
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        base,
                        "focus-visible:outline-2 focus-visible:outline-ring",
                        active ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/80 hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon aria-hidden className="size-4 shrink-0" />
                      {!collapsed && label}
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
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-sidebar transition-[width] duration-200 ease-out md:block",
          collapsed ? "w-[4.25rem]" : "w-60"
        )}
      >
        {sidebar}
      </aside>

      {/* Mobile slide-in menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/40" onClick={() => setMenuOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-border bg-sidebar shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex size-10 items-center justify-center rounded-xl ring-1 ring-border transition hover:bg-muted md:hidden"
          >
            {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className="hidden size-10 items-center justify-center rounded-xl ring-1 ring-border transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring md:flex"
          >
            {collapsed ? <PanelLeft aria-hidden className="size-5" /> : <PanelLeftClose aria-hidden className="size-5" />}
          </button>

          <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggleButton className="size-10" onChange={(p) => void saveThemePreferenceAction(toServer(p))} />
            <UserMenu user={user} />
          </div>
        </header>

        <main id="admin-main" className="min-w-0 flex-1 px-4 py-6 sm:px-5 lg:py-8 xl:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}