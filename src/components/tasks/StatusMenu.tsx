"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { Task, TaskStatus } from "@/types/db";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { StatusPill, cx } from "@/components/ui/primitives";

/**
 * One-tap status switching. Picking "Delayed" never saves directly —
 * it opens the delay-reason sheet, which is the only way into that state.
 */
export function useSetStatus() {
  const { updateTask } = useStore();
  const { openDelay } = useUI();
  return (task: Task, status: TaskStatus) => {
    if (status === task.status) return;
    if (status === "delayed") {
      openDelay(task.id);
      return;
    }
    void updateTask(task.id, { status });
  };
}

export function StatusMenu({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const setStatus = useSetStatus();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Status: ${STATUS_META[task.status].label}. Change status`}
        className="flex h-11 items-center gap-0.5 rounded-lg px-1 hover:bg-subtle"
      >
        <StatusPill status={task.status} />
        <ChevronDown className="h-3 w-3 text-muted" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-card p-1 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.12)]"
        >
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              role="menuitemradio"
              aria-checked={task.status === s}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                setStatus(task, s);
              }}
              className={cx(
                "flex h-11 w-full items-center justify-between rounded-lg px-2 text-left hover:bg-subtle md:h-9",
              )}
            >
              <StatusPill status={s} />
              {task.status === s && <Check className="h-3.5 w-3.5 text-muted" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
