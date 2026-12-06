import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

import LoginForm from "@/components/admin/LoginForm";
import BrandLogo from "@/components/brand/BrandLogo";
import { ThemeToggleButton } from "@/components/theme/ThemeToggle";
import { safeAdminRedirect } from "@/lib/admin/config";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface-subtle px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[30rem] w-[min(48rem,110%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_22%,transparent),transparent)] blur-2xl"
      />
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggleButton />
      </div>

      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>

        <section aria-labelledby="login-heading" className="mt-8 rounded-[1.75rem] bg-card p-7 shadow-[0_30px_70px_-35px_color-mix(in_oklab,var(--ink)_45%,transparent)] ring-1 ring-border sm:p-9">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-secondary">
            <Lock aria-hidden className="size-5" />
          </span>
          <h1 id="login-heading" className="mt-5 text-2xl font-semibold tracking-tight">
            Sign in to the dashboard
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">For ITQAAN staff. Use the account an administrator created for you.</p>

          <div className="mt-7">
            <Suspense fallback={<div className="h-[15.5rem]" aria-hidden />}>
              <LoginFormWithRedirect searchParams={searchParams} />
            </Suspense>
          </div>
        </section>

        <p className="mt-6 text-center text-sm text-muted-foreground">Forgot your password? Ask an administrator to reset it.</p>
        <p className="mt-3 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            <ArrowLeft aria-hidden className="size-4" />
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}

async function LoginFormWithRedirect({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={safeAdminRedirect(typeof next === "string" ? next : null)} />;
}
