"use client";

import { useMemo } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { dayOf, formatDay, formatTime } from "@/lib/dates";
import { EmptyState, Group, Initials, PageTitle, SectionLabel } from "@/components/ui/primitives";
import { PersonPills } from "@/components/tasks/PersonPills";
import { PhaseTag } from "@/components/tasks/TaskRow";
import { usePageGate } from "@/components/shell/usePageGate";

function LogRow({ task }: { task: Task }) {
  const { profileById, phaseById, updateTask } = useStore();
  const { openTask } = useUI();
  const by = profileById(task.completed_by);
  const phase = phaseById(task.phase_id);
  return (
    <li className="relative before:absolute before:left-[52px] before:right-0 before:top-0 before:h-px before:bg-line first:before:hidden">
      <div className="flex items-start gap-3 px-4 py-3.5">
        <button
          type="button"
          onClick={() => void updateTask(task.id, { status: "todo" })}
          aria-label={`Reopen “${task.title}”`}
          title="Reopen"
          className="-m-3 mt-[-11px] flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green text-white dark:text-[#09090b]">
            <Check className="h-3 w-3" strokeWidth={3.25} />
          </span>
        </button>
        <button type="button" onClick={() => openTask(task.id)} className="min-w-0 flex-1 text-left">
          <span className="block text-[15px] leading-5 tracking-[-0.01em] text-muted [overflow-wrap:anywhere]">{task.title}</span>
          <span className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Initials profile={by} size="xs" />
              {by?.name ?? "Someone"}
            </span>
            {phase && <PhaseTag title={phase.title} />}
          </span>
        </button>
        <span className="shrink-0 pt-0.5 text-[12px] tabular-nums text-faint">
          {task.completed_at && formatTime(task.completed_at)}
        </span>
      </div>
    </li>
  );
}

export default function CompletedPage() {
  const { tasks } = useStore();
  const { person } = useUI();
  const gate = usePageGate();

  const { groups, total } = useMemo(() => {
    // The person filter here means "completed by" — that's what the log is about.
    const done = tasks
      .filter((t) => t.status === "completed" && t.completed_at && (!person || t.completed_by === person))
      .sort((a, b) => b.completed_at!.localeCompare(a.completed_at!));
    const groups: { label: string; tasks: Task[] }[] = [];
    for (const t of done) {
      const label = formatDay(dayOf(t.completed_at!));
      const last = groups[groups.length - 1];
      if (last?.label === label) last.tasks.push(t);
      else groups.push({ label, tasks: [t] });
    }
    return { groups, total: done.length };
  }, [tasks, person]);

  return (
    <>
      <PageTitle title="Completed" subtitle={`${total} task${total === 1 ? "" : "s"} shipped`} />
      {gate ?? (
        <>
          <PersonPills className="mb-2" />
          {groups.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="Nothing shipped yet"
              hint="Completed tasks appear here, newest first."
            />
          ) : (
            groups.map((g) => (
              <section key={g.label} className="anim-rise">
                <SectionLabel count={g.tasks.length}>{g.label}</SectionLabel>
                <Group>
                  {g.tasks.map((t) => (
                    <LogRow key={t.id} task={t} />
                  ))}
                </Group>
              </section>
            ))
          )}
        </>
      )}
    </>
  );
}
