/**
 * Theme preference shared by the public website and the admin dashboard.
 *
 * The choice is stored in localStorage and applied by an inline script in
 * <head> before the first paint (see components/theme/ThemeScript.tsx), the
 * approach in Next.js's "Preventing flash before hydration" guide. It is not
 * read from a cookie on the server: under Cache Components that would make
 * every page dynamic.
 */

export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "itqaan-theme";
/** Fired on window whenever the preference changes in this tab. */
export const THEME_EVENT = "itqaan-theme-change";
/** Used when nothing is stored (D13): follow the visitor's system setting. */
export const DEFAULT_THEME: ThemePreference = "system";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * The script body, also used client-side, so both share one implementation.
 * Kept dependency-free and tiny because it is inlined in every page.
 */
export const THEME_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)},d=${JSON.stringify(DEFAULT_THEME)};var p=localStorage.getItem(k);if(p!=="light"&&p!=="dark"&&p!=="system")p=d;var dark=p==="dark"||(p==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",dark);r.style.colorScheme=dark?"dark":"light"}catch(e){}})()`;

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Save and apply a preference immediately (no reload). */
export function setThemePreference(preference: ThemePreference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Private mode or blocked storage: still apply for this page view.
  }
  applyThemePreference(preference);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function applyThemePreference(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}
