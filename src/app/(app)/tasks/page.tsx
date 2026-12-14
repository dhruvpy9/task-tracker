"use client";

import { useMemo, useState } from "react";
import { ListTodo, SlidersHorizontal, X } from "lucide-react";
import type { Task } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { byPerson, sortOpen } from "@/lib/selectors";
import { PRIORITY_META } from "@/lib/status";
import { EmptyState, PageTitle, Pill, Rail, SectionLabel, cx } from "@/components/ui/primitives";
import { Button } from "@/components/ui/fields";
import { PersonPills } from "@/components/tasks/PersonPills";
import { TaskGroup } from "@/components/tasks/TaskRow";
import { useViewDefaults } from "@/components/tasks/useViewDefaults";
import { usePageGate } from "@/components/shell/usePageGate";
import {
  DEFAULT_FILTERS,
  FilterSheet,
  NO_PHASE,
  secondaryCount,
  type StatusFilter,
  type TaskFilters,
} from "@/components/tasks/FilterSheet";

const STATUS_PILLS: { value: StatusFilter; label: string }[] = [
  { value: "open", label: "All open" },
  { value: "todo", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "delayed", label: "Delayed" },
];

export default function TasksPage() {
  const { tasks, phases, phaseById } = useStore();
  const { person } = useUI();
  const gate = usePageGate();
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);

  useViewDefaults({
    ...(filters.phase && filters.phase !== NO_PHASE ? { phase_id: filters.phase } : {}),
    ...(person ? { assignee_id: person } : {}),
  });

  const { groups, total, statusCounts } = useMemo(() => {
    // Everything except the status filter — used for the counts on the rail.
    let base = byPerson(tasks, person).filter((t) => t.status !== "completed");
    if (filters.phase === NO_PHASE) base = base.filter((t) => !t.phase_id);
    else if (filters.phase) base = base.filter((t) => t.phase_id === filters.phase);
    if (filters.priority) base = base.filter((t) => t.priority === filters.priority);

    const statusCounts: Record<StatusFilter, number> = {
      open: base.length,
      todo: base.filter((t) => t.status === "todo").length,
      in_progress: base.filter((t) => t.status === "in_progress").length,
      delayed: base.filter((t) => t.status === "delayed").length,
    };

    const list = (filters.status === "open" ? base : base.filter((t) => t.status === filters.status)).sort(sortOpen);

    const groups: { key: string; title: string; tasks: Task[] }[] = [];
    for (const p of phases) {
      const ts = list.filter((t) => t.phase_id === p.id);
      if (ts.length) groups.push({ key: p.id, title: p.title, tasks: ts });
    }
    const loose = list.filter((t) => !t.phase_id || !phases.some((p) => p.id === t.phase_id));
    if (loose.length) groups.push({ key: NO_PHASE, title: "No phase", tasks: loose });
    return { groups, total: list.length, statusCounts };
  }, [tasks, phases, person, filters]);

  const extra = secondaryCount(filters);
  const phaseLabel = filters.phase === NO_PHASE ? "No phase" : phaseById(filters.phase)?.title;

  return (
    <>
      <PageTitle title="Tasks" subtitle={`${total} open task${total === 1 ? "" : "s"}`} />
      {gate ?? (
        <>
          <PersonPills className="mb-1" />

          <div className="flex items-center gap-1">
            <Rail bleed="left" className="flex-1">
              {STATUS_PILLS.map((f) => (
                <Pill
                  key={f.value}
                  active={filters.status === f.value}
                  count={statusCounts[f.value]}
                  onClick={() => setFilters({ ...filters, status: f.value })}
                >
                  {f.value === "delayed" && statusCounts.delayed > 0 && filters.status !== "delayed" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-ring" />
                  )}
                  {f.label}
                </Pill>
              ))}
            </Rail>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label={`Filters${extra ? ` (${extra} active)` : ""}`}
              className="group flex h-11 shrink-0 items-center"
            >
              <span
                className={cx(
                  "relative flex h-[34px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium shadow-card ring-1 ring-inset transition group-active:scale-95",
                  extra ? "bg-fg text-canvas ring-transparent" : "bg-card text-muted ring-line hover:text-fg",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden min-[400px]:inline">Filters</span>
                {extra > 0 && (
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-canvas px-1 text-[11px] font-semibold tabular-nums text-fg">
                    {extra}
                  </span>
                )}
              </span>
            </button>
          </div>

          {extra > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {phaseLabel && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...filters, phase: null })}
                  className="inline-flex h-8 max-w-full items-center gap-1 rounded-full bg-fill pl-3 pr-2 text-[12px] text-muted active:scale-95"
                >
                  <span className="truncate">Phase: {phaseLabel}</span>
                  <X className="h-3.5 w-3.5 shrink-0" />
                </button>
              )}
              {filters.priority && (
                <button
                  type="button"
                  onClick={() => setFilters({ ...filters, priority: null })}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-fill pl-3 pr-2 text-[12px] text-muted active:scale-95"
                >
                  Priority: {PRIORITY_META[filters.priority].label}
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {groups.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={<ListTodo className="h-5 w-5" />}
                title={tasks.length === 0 ? "No tasks yet" : "Nothing matches"}
                hint={
                  tasks.length === 0
                    ? "Tap + to add your first task."
                    : filters.status === "delayed"
                      ? "No delayed tasks. Nice."
                      : "Try a different filter."
                }
                action={
                  extra > 0 || filters.status !== "open" ? (
                    <Button variant="ghost" onClick={() => setFilters(DEFAULT_FILTERS)}>
                      Reset filters
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.key} className="anim-rise">
                <SectionLabel count={g.tasks.length}>{g.title}</SectionLabel>
                <TaskGroup tasks={g.tasks} showPhase={false} showPin />
              </section>
            ))
          )}

          {sheetOpen && (
            <FilterSheet value={filters} onChange={setFilters} onClose={() => setSheetOpen(false)} resultCount={total} />
          )}
        </>
      )}
    </>
  );
}
