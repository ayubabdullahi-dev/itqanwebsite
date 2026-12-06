import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Clock aria-hidden className="size-6" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">This section isn&apos;t available yet</h1>
      <p className="mt-2 text-muted-foreground">
        It may still be in development, or the address is wrong. Sections appear in the menu as soon as they are ready.
      </p>
      <Link
        href="/admin"
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to overview
      </Link>
    </div>
  );
}
