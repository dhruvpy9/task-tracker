"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Calendar, ChevronRight, Pencil, Plus } from "lucide-react";
import type { Phase, Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { formatDay, isOverdue } from "@/lib/dates";
import { sortOpen } from "@/lib/selectors";
import { cx } from "@/components/ui/primitives";
import { TaskList } from "@/components/tasks/TaskRow";

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent md:h-9 md:w-9";

export function PhaseCard({
  phase,
  tasks,
  prevId,
  nextId,
  nextPhase,
  defaultOpen,
}: {
  phase: Phase;
  tasks: Task[];
  prevId?: string;
  nextId?: string;
  /** The next not-completed phase in order — target for "move open tasks". */
  nextPhase?: Phase;
  defaultOpen?: boolean;
}) {
  const { swapPhases, moveOpenTasks, tasks: allTasks } = useStore();
  const { openPhase, openNewTask } = useUI();
  const [open, setOpen] = useState(!!defaultOpen);
  const [confirmMove, setConfirmMove] = useState(false);

  const done = tasks.filter((t) => t.status === "completed").length;
  const total = tasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const openTasks = tasks.filter((t) => t.status !== "completed");
  const sorted = [...openTasks.sort(sortOpen), ...tasks.filter((t) => t.status === "completed")];
  // The move acts on every open task in the phase, regardless of the person filter.
  const movable = allTasks.filter((t) => t.phase_id === phase.id && t.status !== "completed").length;
  const late = phase.status !== "completed" && isOverdue(phase.target_date);

  return (
    <article className="rounded-xl border border-line bg-card">
      <div className="flex items-start gap-1 p-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-2 rounded-lg p-2 text-left hover:bg-subtle/60"
        >
          <ChevronRight
            className={cx("mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform", open && "rotate-90")}
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-medium">{phase.title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
              {phase.target_date && (
                <span className={cx("inline-flex items-center gap-1", late && "text-overdue")}>
                  <Calendar className="h-3 w-3" />
                  {formatDay(phase.target_date)}
                </span>
              )}
              <span className="tabular-nums">
                {done} / {total} tasks completed
              </span>
            </div>
            <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-subtle" aria-hidden>
              <div className="h-full rounded-full bg-done-fg transition-[width]" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </button>
        <div className="flex shrink-0 items-center">
          <button type="button" className={iconBtn} disabled={!prevId} onClick={() => prevId && void swapPhases(phase.id, prevId)} aria-label="Move phase up">
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" className={iconBtn} disabled={!nextId} onClick={() => nextId && void swapPhases(phase.id, nextId)} aria-label="Move phase down">
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" className={iconBtn} onClick={() => openPhase(phase.id)} aria-label="Edit phase">
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line p-3">
          {phase.description && <p className="mb-3 px-1 text-sm text-muted">{phase.description}</p>}
          {total > 0 ? (
            <TaskList tasks={sorted} showPhase={false} />
          ) : (
            <p className="px-1 py-2 text-sm text-muted">No tasks in this phase yet.</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openNewTask({ phase_id: phase.id })}
              className="flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted hover:bg-subtle hover:text-fg md:h-9"
            >
              <Plus className="h-4 w-4" /> Add task
            </button>
            {nextPhase && movable > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (!confirmMove) return setConfirmMove(true);
                  setConfirmMove(false);
                  await moveOpenTasks(phase.id, nextPhase.id);
                }}
                onBlur={() => setConfirmMove(false)}
                className={cx(
                  "ml-auto flex h-11 items-center gap-1.5 rounded-lg border px-3 text-sm md:h-9",
                  confirmMove ? "border-fg text-fg" : "border-line text-muted hover:text-fg",
                )}
              >
                {confirmMove ? "Confirm move" : `Move ${movable} open to`}
                <ArrowRight className="h-3.5 w-3.5" />
                <span className="max-w-40 truncate">{nextPhase.title}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
