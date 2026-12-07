"use client";

import AdminApiDown from "@/components/admin/AdminApiDown";

/** Catches requireUser() when the API is offline (pages that still call it). */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  if (error.message === "ITQAAN_API_UNREACHABLE") return <AdminApiDown />;
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm text-muted-foreground">Something went wrong loading this page.</p>
      <button type="button" onClick={reset} className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
        Try again
      </button>
    </div>
  );
}