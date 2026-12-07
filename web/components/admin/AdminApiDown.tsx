import Link from "next/link";
import { ServerCrash } from "lucide-react";

/** Shown when the dashboard has a session but the Express API is not reachable. */
export default function AdminApiDown() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-subtle px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ServerCrash aria-hidden className="size-7" />
      </span>
      <h1 className="mt-6 text-xl font-semibold tracking-tight">ITQAAN API is not running</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The admin dashboard needs the API on <strong className="font-medium text-foreground">http://localhost:4000</strong>. Start it
        in a second terminal, then refresh this page.
      </p>
      <pre className="mt-6 max-w-full overflow-x-auto rounded-xl bg-card px-4 py-3 text-left text-xs ring-1 ring-border">
        cd D:\2026\Itqaanwebsite{"\n"}
        npm run dev:api
      </pre>
      <Link href="/" className="mt-6 text-sm font-medium text-primary hover:underline">
        Back to the website
      </Link>
    </div>
  );
}