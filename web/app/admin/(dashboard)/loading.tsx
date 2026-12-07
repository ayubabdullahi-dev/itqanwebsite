/**
 * Shown while a dashboard page loads. It also gives each page its own
 * Suspense boundary, which Cache Components needs because pages read the
 * session (request data).
 */
import { adminPageClass } from "@/components/admin/AdminPage";

export default function DashboardLoading() {
  return (
    <div aria-busy aria-label="Loading" className={adminPageClass()}>
      <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
