"use client";

import type { ReactNode } from "react";
import { Loader2, LogOut, X } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { UIProvider } from "@/lib/ui";
import { logout } from "@/app/login/actions";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { SheetHost } from "./SheetHost";
import { ThemeToggle } from "./ThemeToggle";

function Gate({ children }: { children: ReactNode }) {
  const { status, error, toast, dismissToast } = useStore();

  if (status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (status === "error" || status === "no-profile") {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6 text-center">
        <div className="max-w-sm">
          <p className="text-sm font-medium">
            {status === "no-profile" ? "Your account has no team profile yet." : "Couldn't load data."}
          </p>
          <p className="mt-1 text-xs text-muted">
            {status === "no-profile"
              ? "Ask an admin to add you to the profiles table (see supabase/seed.sql)."
              : error}
          </p>
          <form action={logout} className="mt-4">
            <button type="submit" className="h-11 rounded-lg border border-line bg-card px-4 text-sm">
              Sign out
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <Sidebar />
      {/* mobile top bar */}
      <div className="flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),0.5rem)] md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-fg text-[11px] font-bold text-canvas">T</div>
          <span className="text-sm font-semibold tracking-tight">Tracker</span>
        </div>
        <div className="-mr-2 flex">
          <ThemeToggle />
          <form action={logout}>
            <button
              type="submit"
              aria-label="Sign out"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
      <main className="md:pl-56">
        <div className="mx-auto w-full max-w-4xl px-4 pb-36 pt-3 md:px-8 md:pb-16 md:pt-10">{children}</div>
      </main>
      <BottomNav />
      <SheetHost />
      {toast && (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-2.5 text-sm md:bottom-6"
        >
          <span className="min-w-0">{toast}</span>
          <button type="button" onClick={dismissToast} aria-label="Dismiss" className="-mr-2 flex h-9 w-9 items-center justify-center text-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <UIProvider>
        <Gate>{children}</Gate>
      </UIProvider>
    </StoreProvider>
  );
}
