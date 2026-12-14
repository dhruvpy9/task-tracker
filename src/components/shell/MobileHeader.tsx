"use client";

import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { Initials } from "@/components/ui/primitives";
import { LiveDot } from "./LiveDot";
import { UserMenu } from "./UserMenu";
import { titleFor } from "./nav";

export function MobileHeader() {
  const pathname = usePathname();
  const { me } = useStore();
  const date = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-glass pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <div className="min-w-0">
          <h1 className="truncate text-[19px] font-semibold leading-6 tracking-[-0.025em]">{titleFor(pathname)}</h1>
          <p className="text-[12px] leading-4 tabular-nums text-muted" suppressHydrationWarning>
            {date}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <LiveDot />
          <UserMenu
            trigger={
              <button
                type="button"
                aria-label="Account and settings"
                className="-mr-1.5 flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90"
              >
                <Initials profile={me ?? undefined} size="md" />
              </button>
            }
          />
        </div>
      </div>
    </header>
  );
}
