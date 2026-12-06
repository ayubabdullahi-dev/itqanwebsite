"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_THEME,
  THEME_EVENT,
  THEME_STORAGE_KEY,
  applyThemePreference,
  readThemePreference,
  setThemePreference,
  type ThemePreference,
} from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      applyThemePreference(readThemePreference());
      onChange();
    }
  };
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function useThemePreference() {
  const preference = useSyncExternalStore(subscribe, readThemePreference, () => DEFAULT_THEME);

  // While "System" is chosen, follow OS changes live.
  useEffect(() => {
    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => applyThemePreference("system");
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [preference]);

  return preference;
}

/**
 * Compact single-button switch for tight spaces (the site header). Each click
 * moves to the next option: Light → Dark → System.
 */
export function ThemeToggleButton({
  className,
  onChange,
}: {
  className?: string;
  /** Called after a change, e.g. to save it to the signed-in account. */
  onChange?: (preference: ThemePreference) => void;
}) {
  const preference = useThemePreference();
  const index = OPTIONS.findIndex((o) => o.value === preference);
  const current = OPTIONS[index] ?? OPTIONS[0];
  const next = OPTIONS[(index + 1) % OPTIONS.length];
  const Icon = current.icon;
  return (
    <button
      type="button"
      onClick={() => {
        setThemePreference(next.value);
        onChange?.(next.value);
      }}
      aria-label={`Theme: ${current.label}. Switch to ${next.label}`}
      title={`Theme: ${current.label}`}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-foreground ring-1 ring-border transition hover:text-primary hover:ring-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      <Icon aria-hidden className="size-[1.1rem]" />
    </button>
  );
}

/**
 * Light / Dark / System switch, shared by the public website and the admin
 * dashboard. Three toggle buttons (aria-pressed), so the current choice is
 * always visible and every option is reachable with Tab.
 */
export default function ThemeToggle({
  className,
  onChange,
}: {
  className?: string;
  onChange?: (preference: ThemePreference) => void;
}) {
  const preference = useThemePreference();

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cn("inline-flex items-center gap-0.5 rounded-full bg-muted p-1 ring-1 ring-border", className)}
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => {
              setThemePreference(value);
              onChange?.(value);
            }}
            className={cn(
              "flex size-8 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
