"use client";

import { useMemo, useState } from "react";
import { ListTodo } from "lucide-react";
import type { Task, TaskStatus } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { byPerson, sortOpen } from "@/lib/selectors";
import { Chip, EmptyState, PageHeader, SectionHeader } from "@/components/ui/primitives";
import { PersonPills } from "@/components/tasks/PersonPills";
import { TaskList } from "@/components/tasks/TaskRow";
import { useViewDefaults } from "@/components/tasks/useViewDefaults";

type StatusFilter = "open" | Exclude<TaskStatus, "completed">;
const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "open", label: "All open" },
  { value: "todo", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "delayed", label: "Delayed" },
];

const NO_PHASE = "__none";

export default function PendingPage() {
  const { tasks, phases } = useStore();
  const { person } = useUI();
  const [status, setStatus] = useState<StatusFilter>("open");
  const [phase, setPhase] = useState<string>("");

  useViewDefaults(
    phase && phase !== NO_PHASE ? { phase_id: phase, ...(person ? { assignee_id: person } : {}) } : person ? { assignee_id: person } : {},
  );

  const groups = useMemo(() => {
    let list = byPerson(tasks, person).filter((t) => t.status !== "completed");
    if (status !== "open") list = list.filter((t) => t.status === status);
    if (phase === NO_PHASE) list = list.filter((t) => !t.phase_id);
    else if (phase) list = list.filter((t) => t.phase_id === phase);
    list.sort(sortOpen);

    const out: { key: string; title: string; tasks: Task[] }[] = [];
    for (const p of phases) {
      const ts = list.filter((t) => t.phase_id === p.id);
      if (ts.length) out.push({ key: p.id, title: p.title, tasks: ts });
    }
    const loose = list.filter((t) => !t.phase_id || !phases.some((p) => p.id === t.phase_id));
    if (loose.length) out.push({ key: NO_PHASE, title: "No phase", tasks: loose });
    return out;
  }, [tasks, phases, person, status, phase]);

  const total = groups.reduce((n, g) => n + g.tasks.length, 0);

  return (
    <>
      <PageHeader title="Pending" subtitle={`${total} open task${total === 1 ? "" : "s"}`} />
      <PersonPills />

      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {STATUS_FILTERS.map((f) => (
            <Chip key={f.value} active={status === f.value} onClick={() => setStatus(f.value)}>
              {f.label}
            </Chip>
          ))}
        </div>
        <select
          value={phase}
          onChange={(e) => setPhase(e.target.value)}
          aria-label="Filter by phase"
          className="h-11 rounded-full border border-line bg-card px-3.5 text-[13px] font-medium text-muted outline-none md:h-9"
        >
          <option value="">All phases</option>
          {phases.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
          <option value={NO_PHASE}>No phase</option>
        </select>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="h-5 w-5" />}
          title="Nothing here"
          hint={status === "delayed" ? "No delayed tasks. Nice." : "No open tasks match these filters."}
        />
      ) : (
        groups.map((g) => (
          <section key={g.key}>
            <SectionHeader title={g.title} count={g.tasks.length} />
            <TaskList tasks={g.tasks} showPhase={false} />
          </section>
        ))
      )}
    </>
  );
}
