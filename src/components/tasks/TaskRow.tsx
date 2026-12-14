"use client";

import { AlertTriangle, ArrowUp, Calendar, Check, Layers, Pin } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { formatDay, isOverdue, todayISO } from "@/lib/dates";
import { Avatar, cx } from "@/components/ui/primitives";
import { StatusMenu } from "./StatusMenu";

export function DelayNote({ task }: { task: Task }) {
  if (task.status !== "delayed" || !task.delay_reason) return null;
  return (
    <div className="mt-1.5 flex items-start gap-1.5 rounded-md border border-delayed-line bg-delayed-bg px-2 py-1.5 text-xs text-delayed-fg">
      <AlertTriangle className="mt-px h-3 w-3 shrink-0" />
      <span className="min-w-0">
        {task.delay_reason}
        {task.revised_date && (
          <span className="opacity-75"> · New ETA {formatDay(task.revised_date)}</span>
        )}
      </span>
    </div>
  );
}

export function TaskRow({
  task,
  showPhase = true,
}: {
  task: Task;
  showPhase?: boolean;
}) {
  const { profileById, phaseById, updateTask } = useStore();
  const { openTask } = useUI();
  const done = task.status === "completed";
  const overdue = !done && isOverdue(task.due_date, todayISO());
  const phase = showPhase ? phaseById(task.phase_id) : undefined;

  return (
    <li className="group flex items-start gap-1 border-b border-line bg-card px-1.5 last:border-b-0 md:px-2">
      {/* Checkbox — 44px target */}
      <button
        type="button"
        onClick={() => void updateTask(task.id, { status: done ? "todo" : "completed" })}
        aria-label={done ? "Mark as not done" : "Mark as done"}
        className="flex h-11 w-11 shrink-0 items-center justify-center"
      >
        <span
          className={cx(
            "flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors",
            done ? "border-done-fg bg-done-fg text-card" : "border-ring group-hover:border-fg",
          )}
        >
          {done && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      </button>

      <button
        type="button"
        onClick={() => openTask(task.id)}
        className="min-w-0 flex-1 py-3 text-left"
      >
        <div
          className={cx(
            "text-[14px] leading-5",
            done && "text-muted line-through decoration-muted/60",
          )}
        >
          {task.priority === "high" && !done && (
            <ArrowUp className="-mt-0.5 mr-1 inline h-3.5 w-3.5 text-overdue" aria-label="High priority" />
          )}
          {task.title}
        </div>
        <DelayNote task={task} />
        {(phase || task.due_date || task.is_today) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
            {task.is_today && !done && (
              <span className="inline-flex items-center gap-1">
                <Pin className="h-3 w-3" /> Today
              </span>
            )}
            {task.due_date && (
              <span className={cx("inline-flex items-center gap-1", overdue && "text-overdue")}>
                <Calendar className="h-3 w-3" />
                {overdue ? `Overdue · ${formatDay(task.due_date)}` : formatDay(task.due_date)}
              </span>
            )}
            {phase && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <Layers className="h-3 w-3 shrink-0" />
                <span className="truncate">{phase.title}</span>
              </span>
            )}
          </div>
        )}
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <StatusMenu task={task} />
        <span className="pr-1">
          <Avatar profile={profileById(task.assignee_id)} />
        </span>
      </div>
    </li>
  );
}

export function TaskList({ tasks, showPhase }: { tasks: Task[]; showPhase?: boolean }) {
  return (
    <ul className="overflow-visible rounded-xl border border-line bg-card [&>li:first-child]:rounded-t-xl [&>li:last-child]:rounded-b-xl">
      {tasks.map((t) => (
        <TaskRow key={t.id} task={t} showPhase={showPhase} />
      ))}
    </ul>
  );
}
