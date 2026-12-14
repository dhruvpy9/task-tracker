"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Calendar, ChevronDown, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import type { Phase, Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { formatDay, isOverdue } from "@/lib/dates";
import { sortOpen } from "@/lib/selectors";
import { PHASE_STATUS_LABEL } from "@/lib/status";
import { cx } from "@/components/ui/primitives";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/Menu";
import { Button } from "@/components/ui/fields";
import { TaskRow } from "@/components/tasks/TaskRow";

export function PhaseCard({
  phase,
  tasks,
  prevId,
  nextId,
  nextPhase,
  defaultOpen,
}: {
  phase: Phase;
  /** Tasks in this phase, already filtered by the person filter. */
  tasks: Task[];
  prevId?: string;
  nextId?: string;
  /** The next not-completed phase in order — target for "move open tasks". */
  nextPhase?: Phase;
  defaultOpen?: boolean;
}) {
  const { swapPhases, moveOpenTasks, deletePhase, tasks: allTasks } = useStore();
  const { openPhase, openNewTask } = useUI();
  const [open, setOpen] = useState(!!defaultOpen);
  const [confirm, setConfirm] = useState<null | "move" | "delete">(null);

  const done = tasks.filter((t) => t.status === "completed").length;
  const total = tasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const sorted = [
    ...tasks.filter((t) => t.status !== "completed").sort(sortOpen),
    ...tasks.filter((t) => t.status === "completed"),
  ];
  // The move acts on every open task in the phase, regardless of the person filter.
  const movable = allTasks.filter((t) => t.phase_id === phase.id && t.status !== "completed").length;
  const linked = allTasks.filter((t) => t.phase_id === phase.id).length;
  const late = phase.status !== "completed" && isOverdue(phase.target_date);
  const isActive = phase.status === "active";

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <div className="flex items-start gap-1 p-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="min-w-0 flex-1 rounded-xl p-3 text-left transition-colors active:bg-fill md:hover:bg-fill/60"
        >
          <div className="flex items-center gap-2">
            {isActive && <span className="h-2 w-2 shrink-0 rounded-full bg-blue" aria-label="Active" />}
            <h3 className="min-w-0 truncate text-[16px] font-semibold tracking-[-0.02em]">{phase.title}</h3>
            <ChevronDown
              className={cx("ml-auto h-4 w-4 shrink-0 text-faint transition-transform duration-300 ease-[var(--ease-ios)]", open && "rotate-180")}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] text-muted">
            {phase.target_date && (
              <span
                className={cx(
                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 tabular-nums",
                  late ? "bg-red/10 text-red" : "bg-fill",
                )}
              >
                <Calendar className="h-3 w-3" />
                {formatDay(phase.target_date)}
              </span>
            )}
            <span className="tabular-nums">
              <span className="font-medium text-fg">{done}</span> / {total} tasks · {pct}%
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-fill-strong" aria-hidden>
            <div
              className={cx("h-full rounded-full transition-[width] duration-700 ease-[var(--ease-ios)]", pct === 100 ? "bg-green" : "bg-fg")}
              style={{ width: `${pct}%` }}
            />
          </div>
        </button>

        <Menu
          trigger={
            <button
              type="button"
              aria-label={`Actions for ${phase.title}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition active:scale-90 hover:bg-fill hover:text-fg"
            >
              <MoreHorizontal className="h-[18px] w-[18px]" />
            </button>
          }
        >
          <div className="px-3 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">
            {PHASE_STATUS_LABEL[phase.status]} phase
          </div>
          <MenuItem icon={<Pencil className="h-4 w-4" />} onSelect={() => openPhase(phase.id)}>
            Edit phase
          </MenuItem>
          <MenuItem icon={<Plus className="h-4 w-4" />} onSelect={() => openNewTask({ phase_id: phase.id })}>
            Add task
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<ArrowUp className="h-4 w-4" />} disabled={!prevId} onSelect={() => prevId && void swapPhases(phase.id, prevId)}>
            Move up
          </MenuItem>
          <MenuItem icon={<ArrowDown className="h-4 w-4" />} disabled={!nextId} onSelect={() => nextId && void swapPhases(phase.id, nextId)}>
            Move down
          </MenuItem>
          {nextPhase && movable > 0 && (
            <MenuItem icon={<ArrowRight className="h-4 w-4" />} onSelect={() => setConfirm("move")}>
              Move {movable} open → {nextPhase.title}
            </MenuItem>
          )}
          <MenuSeparator />
          <MenuItem icon={<Trash2 className="h-4 w-4" />} danger onSelect={() => setConfirm("delete")}>
            Delete phase
          </MenuItem>
        </Menu>
      </div>

      {confirm && (
        <div className="anim-rise mx-3 mb-3 rounded-xl bg-fill p-3">
          <p className="text-[13px] text-fg">
            {confirm === "move"
              ? `Move ${movable} open task${movable === 1 ? "" : "s"} to “${nextPhase?.title}”?`
              : `Delete “${phase.title}”?${linked ? ` ${linked} task${linked === 1 ? "" : "s"} will be kept without a phase.` : ""}`}
          </p>
          <div className="mt-2.5 flex justify-end gap-2">
            <Button variant="plain" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant={confirm === "delete" ? "danger" : "primary"}
              className={confirm === "delete" ? "bg-red/10" : ""}
              onClick={() => {
                if (confirm === "move" && nextPhase) void moveOpenTasks(phase.id, nextPhase.id);
                if (confirm === "delete") void deletePhase(phase.id);
                setConfirm(null);
              }}
            >
              {confirm === "move" ? "Move tasks" : "Delete"}
            </Button>
          </div>
        </div>
      )}

      <div
        className={cx(
          "grid transition-[grid-template-rows] duration-300 ease-[var(--ease-ios)]",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-line">
            {phase.description && <p className="px-4 pt-3 text-[13px] leading-5 text-muted">{phase.description}</p>}
            {total > 0 ? (
              <ul>
                {sorted.map((t) => (
                  <TaskRow key={t.id} task={t} showPhase={false} />
                ))}
              </ul>
            ) : (
              <p className="px-4 py-4 text-[13px] text-muted">No tasks in this phase yet.</p>
            )}
            <button
              type="button"
              onClick={() => openNewTask({ phase_id: phase.id })}
              className="flex h-12 w-full items-center gap-3 border-t border-line px-4 text-[14px] text-muted transition-colors active:bg-fill hover:text-fg"
            >
              <Plus className="h-4 w-4" />
              Add task to this phase
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
