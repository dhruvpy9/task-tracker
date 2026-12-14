"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Sun } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { todayISO } from "@/lib/dates";
import { byPerson, completedToday, isTodayTask, needsAttention, sortOpen } from "@/lib/selectors";
import { EmptyState, PageTitle, SectionLabel, cx } from "@/components/ui/primitives";
import { PersonPills } from "@/components/tasks/PersonPills";
import { QuickAdd } from "@/components/tasks/QuickAdd";
import { TaskGroup, TaskRow } from "@/components/tasks/TaskRow";
import { useViewDefaults } from "@/components/tasks/useViewDefaults";
import { usePageGate } from "@/components/shell/usePageGate";

const TODAY_DEFAULTS = { is_today: true };
type Focus = "all" | "today" | "in_progress" | "attention" | "done";

export default function TodayPage() {
  const { tasks } = useStore();
  const { person } = useUI();
  const [focus, setFocus] = useState<Focus>("all");
  useViewDefaults(TODAY_DEFAULTS);
  const gate = usePageGate();
  const today = todayISO();

  const v = useMemo(() => {
    const mine = byPerson(tasks, person);
    const attention = mine.filter((t) => needsAttention(t, today)).sort(sortOpen);
    const attentionIds = new Set(attention.map((t) => t.id));
    const todays = mine.filter((t) => isTodayTask(t, today) && !attentionIds.has(t.id));
    const byDoneDesc = (a: Task, b: Task) => (b.completed_at ?? "").localeCompare(a.completed_at ?? "");
    return {
      attention,
      inProgressToday: todays.filter((t) => t.status === "in_progress").sort(sortOpen),
      inProgressAll: mine.filter((t) => t.status === "in_progress").sort(sortOpen),
      pending: todays.filter((t) => t.status === "todo").sort(sortOpen),
      done: mine.filter((t) => completedToday(t, today)).sort(byDoneDesc),
      todayOpen: mine.filter((t) => t.status !== "completed" && isTodayTask(t, today)).length,
    };
  }, [tasks, person, today]);

  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  const stats: { key: Focus; label: string; value: number; tone?: "amber" | "green" | "blue" }[] = [
    { key: "today", label: "Today", value: v.todayOpen },
    { key: "in_progress", label: "In Progress", value: v.inProgressAll.length, tone: "blue" },
    { key: "attention", label: "Delayed", value: v.attention.length, tone: "amber" },
    { key: "done", label: "Done", value: v.done.length, tone: "green" },
  ];

  const show = (k: Exclude<Focus, "all">) => focus === "all" || focus === k;
  const sections: { key: string; title: string; tasks: Task[] }[] =
    focus === "in_progress"
      ? [{ key: "ip", title: "In Progress", tasks: v.inProgressAll }]
      : [
          ...(show("today") ? [{ key: "ip", title: "In Progress", tasks: v.inProgressToday }] : []),
          ...(show("today") ? [{ key: "pending", title: "Pending", tasks: v.pending }] : []),
          ...(show("done") ? [{ key: "done", title: "Completed Today", tasks: v.done }] : []),
        ].filter((s) => s.tasks.length > 0);
  const showAttention = v.attention.length > 0 && show("attention");
  const nothing = !showAttention && sections.length === 0;

  return (
    <>
      <PageTitle title="Today" subtitle={dateLabel} />
      {gate ?? (
        <>
          <PersonPills className="mb-3" />

          {/* Metric strip: 2×2 bento on phones, 4-up on wider screens. Tap to focus. */}
          <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map((s) => {
              const active = focus === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFocus(active ? "all" : s.key)}
                  className={cx(
                    "rounded-2xl border bg-card px-4 py-3 text-left shadow-card transition-[border-color,transform,box-shadow] duration-200 ease-[var(--ease-ios)] active:scale-[0.97]",
                    active ? "border-fg/40 ring-1 ring-fg/20" : "border-line hover:border-line-strong",
                  )}
                >
                  <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
                    {s.tone && (
                      <span
                        className={cx(
                          "h-1.5 w-1.5 rounded-full",
                          s.tone === "amber" && (s.value > 0 ? "bg-amber-ring" : "bg-faint/50"),
                          s.tone === "green" && "bg-green",
                          s.tone === "blue" && "bg-blue",
                        )}
                      />
                    )}
                    {s.label}
                  </div>
                  <div
                    className={cx(
                      "mt-1 text-[24px] font-semibold leading-7 tracking-[-0.03em] tabular-nums",
                      s.tone === "amber" && s.value > 0 && "text-amber",
                    )}
                  >
                    {s.value}
                  </div>
                </button>
              );
            })}
          </div>

          {showAttention && (
            <section className="anim-rise relative mb-6 overflow-hidden rounded-2xl border border-amber-line bg-amber-soft">
              <span className="absolute inset-y-0 left-0 w-[3px] bg-amber-ring" aria-hidden />
              <div className="flex items-center gap-1.5 px-4 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wider text-amber">
                <AlertTriangle className="h-3.5 w-3.5" />
                Needs attention
                <span className="tabular-nums opacity-70">{v.attention.length}</span>
              </div>
              <ul>
                {v.attention.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </ul>
            </section>
          )}

          {focus === "all" && (
            <div className="mb-2">
              <QuickAdd defaults={TODAY_DEFAULTS} placeholder="Add a task for today" />
            </div>
          )}

          {nothing ? (
            <div className="mt-6">
              <EmptyState
                icon={<Sun className="h-5 w-5" />}
                title={focus === "all" ? "A clear day" : "Nothing here"}
                hint={
                  focus === "all"
                    ? "Add a task above, or pin one to Today from the Tasks tab."
                    : "Tap the highlighted stat again to see everything."
                }
              />
            </div>
          ) : (
            sections.map((s) => (
              <section key={s.key} className="anim-rise">
                <SectionLabel count={s.tasks.length}>{s.title}</SectionLabel>
                <TaskGroup tasks={s.tasks} />
              </section>
            ))
          )}
        </>
      )}
    </>
  );
}
