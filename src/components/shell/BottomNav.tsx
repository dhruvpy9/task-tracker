"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { useUI } from "@/lib/ui";
import { cx } from "@/components/ui/primitives";
import { NAV, isActive } from "./nav";

export function BottomNav() {
  const pathname = usePathname();
  const { openNewTask } = useUI();
  return (
    <>
      <button
        type="button"
        onClick={() => openNewTask()}
        aria-label="New task"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-fg text-canvas shadow-[0_2px_8px_rgba(0,0,0,0.12)] active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/95 backdrop-blur md:hidden">
        <ul className="grid grid-cols-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cx(
                    "flex h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                    active ? "text-fg" : "text-muted",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
