"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDown, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { todayISO } from "@/lib/dates";
import { byPerson, isTodayTask, needsAttention } from "@/lib/selectors";
import { Initials, cx } from "@/components/ui/primitives";
import { LiveDot } from "./LiveDot";
import { UserMenu } from "./UserMenu";
import { NAV, isActive } from "./nav";

export function Logo() {
  return (
    <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden>
      <rect width="64" height="64" rx="15" className="fill-fg" />
      <circle cx="32" cy="32" r="16" fill="none" className="stroke-canvas" strokeWidth="4" />
      <path d="M25.3 32.3l5 5 9-9.6" fill="none" className="stroke-canvas" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { me, tasks, status } = useStore();
  const { openNewTask, person } = useUI();
  const today = todayISO();
  const mine = byPerson(tasks, person);
  const ready = status === "ready";
  const counts: Record<string, number> = ready
    ? {
        "/": mine.filter((t) => t.status !== "completed" && isTodayTask(t, today)).length,
        "/tasks": mine.filter((t) => t.status !== "completed").length,
      }
    : {};
  const attention = ready ? mine.filter((t) => needsAttention(t, today)).length : 0;

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-canvas px-3 pb-3 pt-5 md:flex">
      <div className="mb-6 flex items-center gap-2.5 px-2.5">
        <Logo />
        <span className="text-[15px] font-semibold tracking-[-0.02em]">Tracker</span>
        <span className="ml-auto">
          <LiveDot />
        </span>
      </div>

      <button
        type="button"
        onClick={() => openNewTask()}
        className="mb-5 flex h-9 items-center justify-between rounded-lg border border-line bg-card px-2.5 text-[13px] text-muted shadow-card transition hover:text-fg active:scale-[0.98]"
      >
        <span className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> New task
        </span>
        <kbd className="rounded border border-line bg-fill px-1.5 font-mono text-[10px] text-muted">N</kbd>
      </button>

      <nav aria-label="Primary" className="flex flex-col gap-0.5">
        {NAV.map(({ href, title, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex h-9 items-center justify-between rounded-lg px-2.5 text-[13.5px] transition-colors",
                active ? "bg-fill-strong font-medium text-fg" : "text-muted hover:bg-fill hover:text-fg",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.8} />
                {title}
              </span>
              <span className="flex items-center gap-1.5">
                {href === "/" && attention > 0 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-ring" title={`${attention} need attention`} />
                )}
                {counts[href] ? <span className="text-[12px] tabular-nums text-faint">{counts[href]}</span> : null}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <UserMenu
          align="start"
          trigger={
            <button
              type="button"
              className="flex h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left transition hover:bg-fill"
            >
              <Initials profile={me ?? undefined} size="md" />
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{me?.name ?? "…"}</span>
              <ChevronsUpDown className="h-3.5 w-3.5 text-faint" />
            </button>
          }
        />
      </div>
    </aside>
  );
}
