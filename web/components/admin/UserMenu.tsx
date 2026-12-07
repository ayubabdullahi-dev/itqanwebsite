"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, MonitorSmartphone, UserCircle } from "lucide-react";

import type { AuthUser } from "@itqaan/shared";

import { logoutAction, logoutEverywhereAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/**
 * The signed-in user's avatar. Opens a small menu with the account details,
 * "Sign out" and "Sign out of all devices". Closes on Escape, on a click
 * outside, and moves focus with the arrow keys.
 */
export default function UserMenu({ user }: { user: AuthUser }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const role = user.role === "ADMIN" ? "Administrator" : "Editor";

  const items = () => [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function onMenuKey(e: React.KeyboardEvent) {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      list[e.key === "Home" ? 0 : list.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  const item =
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Account menu for ${user.name}`}
        className="flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-0.5 transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:pl-3 sm:pr-1"
      >
        <span className="hidden text-right sm:block">
          <span className="block text-sm font-semibold leading-tight">{user.name}</span>
          <span className="block text-xs text-muted-foreground">{role}</span>
        </span>
        <span className="flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{initials(user.name)}</span>
        <ChevronDown aria-hidden className={cn("hidden size-4 text-muted-foreground transition-transform sm:block", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKey}
          className="absolute right-0 top-full z-40 mt-2 w-72 rounded-2xl bg-card p-2 shadow-[0_24px_60px_-20px_color-mix(in_oklab,var(--ink)_45%,transparent)] ring-1 ring-border"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
              {initials(user.name)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{user.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">{role}</span>
            </span>
          </div>
          <div className="my-1 h-px bg-border" role="separator" />
          <Link href="/admin/profile" role="menuitem" onClick={() => setOpen(false)} className={item}>
            <UserCircle aria-hidden className="size-4 text-muted-foreground" />
            Profile settings
          </Link>
          <form action={logoutAction}>
            <button type="submit" role="menuitem" className={item}>
              <LogOut aria-hidden className="size-4 text-muted-foreground" />
              Sign out
            </button>
          </form>
          <form action={logoutEverywhereAction}>
            <button type="submit" role="menuitem" className={cn(item, "text-destructive hover:bg-destructive/10 focus-visible:bg-destructive/10")}>
              <MonitorSmartphone aria-hidden className="size-4" />
              <span>
                Sign out of all devices
                <span className="block text-xs font-normal text-muted-foreground">Ends every session, including this one</span>
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
