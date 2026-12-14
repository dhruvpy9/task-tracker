"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import type { Task, TaskStatus } from "@/types/db";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Menu, MenuItem } from "@/components/ui/Menu";
import { cx } from "@/components/ui/primitives";

/**
 * Status changes go through here. Choosing "Delayed" never saves directly —
 * it opens the delay-reason sheet, the only way into that state.
 */
export function useSetStatus() {
  const { updateTask } = useStore();
  const { openDelay } = useUI();
  return (task: Task, status: TaskStatus) => {
    if (status === "delayed") {
      openDelay(task.id);
      return;
    }
    if (status === task.status) return;
    if (typeof navigator !== "undefined" && "vibrate" in navigator && status === "completed") navigator.vibrate?.(8);
    void updateTask(task.id, { status });
  };
}

/** The visual ring for each status (20px). */
export function StatusRing({ status, size = 20 }: { status: TaskStatus; size?: number }) {
  const s = { width: size, height: size };
  switch (status) {
    case "completed":
      return (
        <span style={s} className="anim-check flex items-center justify-center rounded-full bg-green text-white dark:text-[#09090b]">
          <Check className="h-[62%] w-[62%]" strokeWidth={3.25} />
        </span>
      );
    case "in_progress":
      return (
        <span style={s} className="relative flex items-center justify-center rounded-full border-[1.75px] border-blue">
          <span className="anim-pulse h-[38%] w-[38%] rounded-full bg-blue" />
        </span>
      );
    case "delayed":
      return (
        <span style={s} className="flex items-center justify-center rounded-full border-[1.75px] border-amber-ring bg-amber-soft">
          <span className="text-[11px] font-bold leading-none text-amber-ring" style={{ fontSize: size * 0.55 }}>
            !
          </span>
        </span>
      );
    default:
      return (
        <span
          style={s}
          className="rounded-full border-[1.75px] border-faint/80 transition-colors group-hover/ring:border-muted"
        />
      );
  }
}

export function StatusMenuItems({ task }: { task: Task }) {
  const setStatus = useSetStatus();
  return (
    <>
      <div className="px-3 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">Set status</div>
      {STATUS_ORDER.map((s) => (
        <MenuItem
          key={s}
          icon={<StatusRing status={s} size={16} />}
          onSelect={() => setStatus(task, s)}
          right={task.status === s ? <Check className="h-4 w-4 text-muted" /> : null}
        >
          {STATUS_META[s].label}
        </MenuItem>
      ))}
    </>
  );
}

/**
 * Tap: complete / reopen. Long-press (touch) or right-click: full status menu.
 * 44×44 hit area around a 20px ring.
 */
export function StatusControl({ task }: { task: Task }) {
  const setStatus = useSetStatus();
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const done = task.status === "completed";

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <Menu
      open={menuOpen}
      onOpenChange={setMenuOpen}
      align="start"
      anchor={
        <button
          type="button"
          aria-label={`${STATUS_META[task.status].label}. Tap to ${done ? "reopen" : "complete"}; long-press for more`}
          onPointerDown={(e) => {
            if (e.pointerType !== "touch") return;
            longPressed.current = false;
            timer.current = setTimeout(() => {
              longPressed.current = true;
              navigator.vibrate?.(10);
              setMenuOpen(true);
            }, 420);
          }}
          onPointerUp={clear}
          onPointerLeave={clear}
          onPointerCancel={clear}
          onContextMenu={(e) => {
            e.preventDefault();
            clear();
            longPressed.current = true;
            setMenuOpen(true);
          }}
          onClick={() => {
            if (longPressed.current) {
              longPressed.current = false;
              return;
            }
            setStatus(task, done ? "todo" : "completed");
          }}
          className="group/ring -m-3 flex h-11 w-11 shrink-0 touch-manipulation select-none items-center justify-center rounded-full transition-transform duration-200 active:scale-90 [-webkit-touch-callout:none]"
        >
          <StatusRing status={task.status} />
        </button>
      }
    >
      <StatusMenuItems task={task} />
    </Menu>
  );
}

/** Desktop-only status pill that opens the same menu with one click. */
export function StatusPillMenu({ task }: { task: Task }) {
  const m = STATUS_META[task.status];
  return (
    <Menu
      trigger={
        <button
          type="button"
          aria-label={`Status: ${m.label}. Change status`}
          className={cx(
            "hidden h-7 shrink-0 items-center rounded-full px-2.5 text-[12px] font-medium opacity-0 transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 md:inline-flex",
            m.soft,
            m.text,
          )}
        >
          {m.label}
        </button>
      }
    >
      <StatusMenuItems task={task} />
    </Menu>
  );
}
