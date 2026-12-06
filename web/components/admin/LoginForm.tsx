"use client";

import { useActionState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";

import { loginAction, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {state.error && (
        <p role="alert" className="flex items-start gap-2.5 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </p>
      )}

      <Label>
        Email
        <Input
          type="email"
          name="email"
          autoComplete="username"
          defaultValue={state.email}
          required
          autoFocus
          className="h-11"
          aria-invalid={!!state.fieldErrors?.email}
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
        />
        {state.fieldErrors?.email && (
          <span id="email-error" className="text-xs font-medium text-destructive">
            {state.fieldErrors.email}
          </span>
        )}
      </Label>

      <Label>
        Password
        <Input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="h-11"
          aria-invalid={!!state.fieldErrors?.password}
          aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
        />
        {state.fieldErrors?.password && (
          <span id="password-error" className="text-xs font-medium text-destructive">
            {state.fieldErrors.password}
          </span>
        )}
      </Label>

      <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm font-semibold">
        {pending && <LoaderCircle aria-hidden className="animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
