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
        className="fixed right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-fg text-canvas shadow-pop transition-transform duration-200 ease-[var(--ease-ios)] active:scale-90 md:hidden"
        style={{ bottom: "calc(env(safe-area-inset-bottom) + 76px)" }}
      >
        <Plus className="h-6 w-6" strokeWidth={2.25} />
      </button>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-glass pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
      >
        <ul className="mx-auto grid h-[60px] max-w-md grid-cols-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="group flex h-full flex-col items-center justify-center gap-0.5"
                >
                  <span
                    className={cx(
                      "flex h-8 w-14 items-center justify-center rounded-full transition-[background-color,transform] duration-300 ease-[var(--ease-ios)] group-active:scale-90",
                      active ? "bg-fill-strong text-fg" : "text-faint",
                    )}
                  >
                    <Icon className="h-[21px] w-[21px]" strokeWidth={active ? 2.2 : 1.8} />
                  </span>
                  <span className={cx("text-[10.5px] font-medium tracking-tight", active ? "text-fg" : "text-faint")}>
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
