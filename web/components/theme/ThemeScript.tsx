import { THEME_SCRIPT } from "@/lib/theme";

/**
 * Applies the saved theme before the first paint. Render once in <head>.
 *
 * Follows the inline-script pattern from the Next.js guide "Preventing flash
 * before hydration": the type switches to text/plain on the client so React
 * doesn't warn about rendering a <script>, and suppressHydrationWarning covers
 * that difference. <html> must also have suppressHydrationWarning, because the
 * script changes its class and style before React hydrates.
 */
export default function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}
