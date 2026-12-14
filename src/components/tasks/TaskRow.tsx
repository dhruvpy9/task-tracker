"use client";

import { Pin } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { formatDay, isOverdue, todayISO } from "@/lib/dates";
import { Group, Initials, cx } from "@/components/ui/primitives";
import { StatusControl, StatusPillMenu } from "./StatusControl";

export function DelayQuote({ task, className }: { task: Task; className?: string }) {
  if (task.status !== "delayed" || !task.delay_reason) return null;
  return (
    <div
      className={cx(
        "mt-2 rounded-r-lg border-l-2 border-amber-ring bg-amber-soft py-1.5 pl-2.5 pr-3 text-[13px] leading-[18px] text-amber",
        className,
      )}
    >
      <span className="line-clamp-3 break-words">{task.delay_reason}</span>
      {task.revised_date && (
        <span className="mt-0.5 block text-[12px] tabular-nums opacity-80">New ETA · {formatDay(task.revised_date)}</span>
      )}
    </div>
  );
}

export function PhaseTag({ title }: { title: string }) {
  return (
    <span className="inline-flex min-w-0 max-w-[150px] items-center rounded-md bg-fill px-1.5 py-[1px] text-[11.5px] text-muted">
      <span className="truncate">{title}</span>
    </span>
  );
}

export function TaskRow({
  task,
  showPhase = true,
  showPin = false,
}: {
  task: Task;
  showPhase?: boolean;
  showPin?: boolean;
}) {
  const { profileById, phaseById } = useStore();
  const { openTask } = useUI();
  const done = task.status === "completed";
  const overdue = !done && isOverdue(task.due_date, todayISO());
  const phase = showPhase ? phaseById(task.phase_id) : undefined;
  const assignee = profileById(task.assignee_id);

  return (
    <li className="group/row relative before:absolute before:left-[52px] before:right-0 before:top-0 before:h-px before:bg-line first:before:hidden">
      <div className="flex items-start gap-3 px-4 py-3.5 transition-colors duration-150 has-[.row-hit:active]:bg-fill md:hover:bg-fill/60">
        <div className="pt-px">
          <StatusControl task={task} />
        </div>

        <button
          type="button"
          onClick={() => openTask(task.id)}
          className="row-hit min-w-0 flex-1 text-left outline-none"
        >
          <span
            className={cx(
              "block text-[15px] leading-5 tracking-[-0.01em] [overflow-wrap:anywhere]",
              done ? "text-faint line-through decoration-faint/70" : "text-fg",
            )}
          >
            {task.title}
          </span>

          <DelayQuote task={task} />

          <span className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
            <Initials profile={assignee} size="xs" />
            {task.priority === "high" && !done && (
              <span className="inline-flex items-center gap-1 text-red" title="High priority">
                <span className="h-1.5 w-1.5 rounded-full bg-red" />
                High
              </span>
            )}
            {task.due_date && !done && (
              <span className={cx("tabular-nums", overdue ? "font-medium text-red" : "")}>
                {overdue ? `Overdue · ${formatDay(task.due_date)}` : formatDay(task.due_date)}
              </span>
            )}
            {showPin && task.is_today && !done && (
              <span className="inline-flex items-center gap-0.5" title="Pinned to Today">
                <Pin className="h-3 w-3" />
              </span>
            )}
            {phase && <PhaseTag title={phase.title} />}
          </span>
        </button>

        <StatusPillMenu task={task} />
      </div>
    </li>
  );
}

export function TaskGroup({
  tasks,
  showPhase,
  showPin,
  className,
}: {
  tasks: Task[];
  showPhase?: boolean;
  showPin?: boolean;
  className?: string;
}) {
  return (
    <Group className={className}>
      {tasks.map((t) => (
        <TaskRow key={t.id} task={t} showPhase={showPhase} showPin={showPin} />
      ))}
    </Group>
  );
}
