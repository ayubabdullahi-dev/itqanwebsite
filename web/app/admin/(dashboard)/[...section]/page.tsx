import { notFound } from "next/navigation";

/**
 * This page always renders "not found", so there is nothing for instant
 * navigation validation to check (it would otherwise report the notFound()
 * as an error). See the "Opting out" section of the Next.js instant
 * navigation guide.
 */
export const instant = false;

/**
 * Any /admin address without its own page (for example a section that is
 * still being built) renders the dashboard's not-found page, inside the
 * dashboard shell, instead of the public website's 404.
 */
export default function UnknownSection() {
  notFound();
}
