import { Suspense } from "react";

import AdminShell from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/admin/session";

/**
 * Every dashboard page renders inside this shell. The session is read inside
 * a Suspense boundary, as Cache Components requires, and a visitor without a
 * valid session is redirected to sign in before any dashboard content renders.
 */
export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <SignedInShell>{children}</SignedInShell>
    </Suspense>
  );
}

async function SignedInShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}

function ShellSkeleton() {
  return (
    <div aria-busy className="flex min-h-screen bg-surface-subtle">
      <div className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:block" />
      <div className="flex flex-1 flex-col">
        <div className="h-16 border-b border-border bg-background" />
        <div className="p-8">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
