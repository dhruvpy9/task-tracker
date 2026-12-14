"use client";

import { useMemo } from "react";
import { AlertTriangle, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { todayISO } from "@/lib/dates";
import { byPerson, completedToday, isTodayTask, needsAttention, sortOpen } from "@/lib/selectors";
import { EmptyState, PageHeader, SectionHeader, cx } from "@/components/ui/primitives";
import { PersonPills } from "@/components/tasks/PersonPills";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskList } from "@/components/tasks/TaskRow";
import { useViewDefaults } from "@/components/tasks/useViewDefaults";

const TODAY_DEFAULTS = { is_today: true };

export default function TodayPage() {
  const { tasks } = useStore();
  const { person } = useUI();
  useViewDefaults(TODAY_DEFAULTS);
  const today = todayISO();

  const v = useMemo(() => {
    const mine = byPerson(tasks, person);
    const attention = mine.filter((t) => needsAttention(t, today)).sort(sortOpen);
    const attentionIds = new Set(attention.map((t) => t.id));
    const todays = mine.filter((t) => isTodayTask(t, today) && !attentionIds.has(t.id));
    return {
      attention,
      inProgress: todays.filter((t) => t.status === "in_progress").sort(sortOpen),
      pending: todays.filter((t) => t.status === "todo").sort(sortOpen),
      done: todays
        .filter((t) => t.status === "completed")
        .sort((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? "")),
      metrics: {
        today: mine.filter((t) => t.status !== "completed" && isTodayTask(t, today)).length,
        inProgress: mine.filter((t) => t.status === "in_progress").length,
        attention: attention.length,
        doneToday: mine.filter((t) => completedToday(t, today)).length,
      },
    };
  }, [tasks, person, today]);

  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const empty = !v.attention.length && !v.inProgress.length && !v.pending.length && !v.done.length;

  return (
    <>
      <PageHeader title="Today" subtitle={dateLabel} />
      <PersonPills />

      <dl className="mb-6 grid grid-cols-4 overflow-hidden rounded-xl border border-line bg-card">
        {[
          { label: "Today", value: v.metrics.today },
          { label: "In Progress", value: v.metrics.inProgress },
          { label: "Delayed", value: v.metrics.attention, warn: v.metrics.attention > 0 },
          { label: "Done Today", value: v.metrics.doneToday },
        ].map((m, i) => (
          <div key={m.label} className={cx("px-3 py-3 md:px-4", i > 0 && "border-l border-line")}>
            <dt className="truncate text-[11px] text-muted md:text-xs">{m.label}</dt>
            <dd className={cx("mt-0.5 text-lg font-semibold tabular-nums", m.warn && "text-delayed-fg")}>{m.value}</dd>
          </div>
        ))}
      </dl>

      {v.attention.length > 0 && (
        <section className="mb-7">
          <div className="mb-2 flex items-center gap-1.5 px-1 text-xs font-medium uppercase tracking-wider text-delayed-fg">
            <AlertTriangle className="h-3.5 w-3.5" />
            Needs attention
            <span className="tabular-nums">{v.attention.length}</span>
          </div>
          <div className="rounded-xl border border-delayed-line">
            <TaskList tasks={v.attention} />
          </div>
        </section>
      )}

      <QuickAdd defaults={TODAY_DEFAULTS} placeholder="Add a task for today…" />

      {empty ? (
        <EmptyState
          icon={<Sun className="h-5 w-5" />}
          title="Nothing on deck for today"
          hint="Add a task above, or pin one from Pending."
        />
      ) : (
        <>
          {v.inProgress.length > 0 && (
            <section>
              <SectionHeader title="In Progress" count={v.inProgress.length} />
              <TaskList tasks={v.inProgress} />
            </section>
          )}
          {v.pending.length > 0 && (
            <section>
              <SectionHeader title="Pending" count={v.pending.length} />
              <TaskList tasks={v.pending} />
            </section>
          )}
          {v.done.length > 0 && (
            <section>
              <SectionHeader title="Completed" count={v.done.length} />
              <TaskList tasks={v.done} />
            </section>
          )}
        </>
      )}
    </>
  );
}
