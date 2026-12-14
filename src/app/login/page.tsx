"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type LoginState } from "./actions";

const initial: LoginState = { error: null };

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-card text-sm font-semibold">
            T
          </div>
          <h1 className="text-lg font-semibold tracking-tight">Sign in to Tracker</h1>
          <p className="mt-1 text-sm text-muted">Team members only.</p>
        </div>

        <form action={action} className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted">Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              autoFocus
              className="h-11 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none focus:border-ring"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted">Password</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-11 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none focus:border-ring"
            />
          </label>

          {state.error && (
            <p role="alert" className="text-sm text-overdue">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-fg text-sm font-medium text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
