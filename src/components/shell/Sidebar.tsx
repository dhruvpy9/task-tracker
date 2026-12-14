"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { todayISO } from "@/lib/dates";
import { byPerson, isTodayTask } from "@/lib/selectors";
import { logout } from "@/app/login/actions";
import { Avatar, cx } from "@/components/ui/primitives";
import { ThemeToggle } from "./ThemeToggle";
import { NAV, isActive } from "./nav";

export function Sidebar() {
  const pathname = usePathname();
  const { me, tasks } = useStore();
  const { openNewTask, person } = useUI();
  const today = todayISO();
  const mine = byPerson(tasks, person);
  const counts: Record<string, number> = {
    "/": mine.filter((t) => t.status !== "completed" && isTodayTask(t, today)).length,
    "/tasks": mine.filter((t) => t.status !== "completed").length,
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-canvas px-3 py-4 md:flex">
      <div className="mb-5 flex items-center gap-2 px-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-fg text-[11px] font-bold text-canvas">T</div>
        <span className="text-sm font-semibold tracking-tight">Tracker</span>
      </div>

      <button
        type="button"
        onClick={() => openNewTask()}
        className="mb-4 flex h-9 items-center justify-between rounded-lg border border-line bg-card px-2.5 text-sm text-muted hover:text-fg"
      >
        <span className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> New task
        </span>
        <kbd className="rounded border border-line px-1.5 font-mono text-[10px]">N</kbd>
      </button>

      <nav className="flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={cx(
                "flex h-9 items-center justify-between rounded-lg px-2.5 text-sm transition-colors",
                active ? "bg-subtle font-medium text-fg" : "text-muted hover:bg-subtle hover:text-fg",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {counts[href] ? <span className="text-xs tabular-nums text-muted">{counts[href]}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center justify-between gap-1 border-t border-line pt-3">
        <div className="flex min-w-0 items-center gap-2 px-1">
          <Avatar profile={me ?? undefined} size="md" />
          <span className="truncate text-sm">{me?.name}</span>
        </div>
        <div className="flex">
          <ThemeToggle className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg" />
          <form action={logout}>
            <button
              type="submit"
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
