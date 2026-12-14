"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type LoginState } from "./actions";

const initial: LoginState = { error: null };

const input =
  "h-12 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[16px] outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-fg/30 focus:ring-4 focus:ring-fill-strong md:h-11 md:text-[15px]";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-5 py-10">
      <div className="anim-rise w-full max-w-[360px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <svg viewBox="0 0 64 64" className="mb-5 h-11 w-11" aria-hidden>
            <rect width="64" height="64" rx="15" className="fill-fg" />
            <circle cx="32" cy="32" r="16" fill="none" className="stroke-canvas" strokeWidth="3.5" />
            <path d="M25.3 32.3l5 5 9-9.6" fill="none" className="stroke-canvas" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 className="text-[22px] font-semibold tracking-[-0.025em]">Sign in to Tracker</h1>
          <p className="mt-1.5 text-[14px] text-muted">Private workspace for the team.</p>
        </div>

        <form action={action} className="space-y-3 rounded-2xl border border-line bg-card p-5 shadow-card">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-muted">Email</span>
            <input name="email" type="email" autoComplete="email" inputMode="email" required autoFocus className={input} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-muted">Password</span>
            <input name="password" type="password" autoComplete="current-password" required className={input} />
          </label>

          {state.error && (
            <p role="alert" className="anim-rise rounded-lg bg-red/10 px-3 py-2 text-[13px] text-red">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-fg text-[15px] font-medium text-canvas transition-[opacity,transform] active:scale-[0.98] disabled:opacity-70 md:h-11"
          >
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
              </>
            ) : (
              "Continue"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
