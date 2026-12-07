import { ACCENT_TOKENS, productAccentSchema, readableForeground, type AccentToken } from "@itqaan/shared";

/**
 * CSS colours for a product accent (decision D6): brand tokens become CSS
 * variables (so they follow Brand identity and dark mode); custom colours stay
 * hex with a readable text colour. Invalid values fall back to Primary.
 */
export function accentColors(value: string): { accent: string; accentForeground: string } {
  const parsed = productAccentSchema.safeParse(value);
  const accent = parsed.success ? parsed.data : "primary";
  if ((ACCENT_TOKENS as readonly string[]).includes(accent)) {
    const token = accent as AccentToken;
    return { accent: `var(--${token})`, accentForeground: `var(--${token}-foreground)` };
  }
  return { accent, accentForeground: readableForeground(accent) };
}
