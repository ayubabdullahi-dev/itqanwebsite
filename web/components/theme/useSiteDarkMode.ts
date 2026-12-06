"use client";

import { useSyncExternalStore } from "react";

/** Watches the `dark` class on <html> (set by ThemeScript / ThemeToggle). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/**
 * True while the site is in dark mode. The server renders light (false);
 * the browser switches right after hydration. Visuals that must be correct on
 * the very first paint should use the `dark:` variant in CSS instead.
 */
export function useSiteDarkMode() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );
}
