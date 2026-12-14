"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { UIProvider } from "@/lib/ui";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { MobileHeader } from "./MobileHeader";
import { SheetHost } from "./SheetHost";

function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;
  return (
    <div
      role="alert"
      className="anim-rise fixed inset-x-4 z-[70] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-line bg-elevated py-2 pl-4 pr-2 text-[14px] shadow-pop bottom-[calc(env(safe-area-inset-bottom)+144px)] md:bottom-6"
    >
      <span className="min-w-0">{toast}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted active:scale-90"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * The (app) shell. It ALWAYS renders {children}: loading / error states are
 * handled inside each page (see usePageGate), never by swapping the segment
 * out — a layout that drops {children} breaks Next's prefetch/segment output.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <UIProvider>
        <Sidebar />
        <MobileHeader />
        <main className="min-h-[100dvh] md:pl-60">
          <div className="mx-auto w-full max-w-4xl px-4 pb-[calc(env(safe-area-inset-bottom)+156px)] pt-4 md:px-10 md:pb-20 md:pt-12">
            {children}
          </div>
        </main>
        <BottomNav />
        <SheetHost />
        <Toast />
      </UIProvider>
    </StoreProvider>
  );
}
