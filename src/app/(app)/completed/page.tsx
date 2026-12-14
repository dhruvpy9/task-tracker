"use client";

import { useMemo } from "react";
import { Check, CheckCircle2, Layers } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { completedBucket, formatTime } from "@/lib/dates";
import { Avatar, EmptyState, PageHeader, SectionHeader } from "@/components/ui/primitives";
import { PersonPills } from "@/components/tasks/PersonPills";

function LogRow({ task }: { task: Task }) {
  const { profileById, phaseById, updateTask } = useStore();
  const { openTask } = useUI();
  const by = profileById(task.completed_by);
  const phase = phaseById(task.phase_id);
  return (
    <li className="flex items-start gap-1 border-b border-line px-1.5 last:border-b-0 md:px-2">
      <button
        type="button"
        onClick={() => void updateTask(task.id, { status: "todo" })}
        aria-label="Reopen task"
        title="Reopen"
        className="flex h-11 w-11 shrink-0 items-center justify-center"
      >
        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-done-fg bg-done-fg text-card">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      </button>
      <button type="button" onClick={() => openTask(task.id)} className="min-w-0 flex-1 py-3 text-left">
        <div className="text-[14px] leading-5 text-muted line-through decoration-muted/60">{task.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Avatar profile={by} />
            {by ? by.name : "Someone"}
          </span>
          {phase && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <Layers className="h-3 w-3 shrink-0" />
              <span className="truncate">{phase.title}</span>
            </span>
          )}
        </div>
      </button>
      <span className="shrink-0 py-3 pr-1 text-xs tabular-nums text-muted">
        {task.completed_at && formatTime(task.completed_at)}
      </span>
    </li>
  );
}

export default function CompletedPage() {
  const { tasks } = useStore();
  const { person } = useUI();

  const groups = useMemo(() => {
    // Person filter here means "completed by", which is what the log is about.
    const done = (person ? tasks.filter((t) => t.completed_by === person) : tasks)
      .filter((t) => t.status === "completed" && t.completed_at)
      .sort((a, b) => b.completed_at!.localeCompare(a.completed_at!));
    const out: { label: string; tasks: Task[] }[] = [];
    for (const t of done) {
      const label = completedBucket(t.completed_at!);
      const last = out[out.length - 1];
      if (last?.label === label) last.tasks.push(t);
      else out.push({ label, tasks: [t] });
    }
    return out;
  }, [tasks, person]);

  const total = groups.reduce((n, g) => n + g.tasks.length, 0);

  return (
    <>
      <PageHeader title="Completed" subtitle={`${total} task${total === 1 ? "" : "s"} shipped`} />
      <PersonPills />
      {groups.length === 0 ? (
        <EmptyState icon={<CheckCircle2 className="h-5 w-5" />} title="Nothing completed yet" hint="Finished tasks show up here." />
      ) : (
        groups.map((g) => (
          <section key={g.label}>
            <SectionHeader title={g.label} count={g.tasks.length} />
            <ul className="rounded-xl border border-line bg-card">
              {g.tasks.map((t) => (
                <LogRow key={t.id} task={t} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
