"use client";

import type { TaskPriority } from "@/types/db";
import { useStore } from "@/lib/store";
import { Sheet } from "@/components/ui/Sheet";
import { Button, ChipSelect } from "@/components/ui/fields";

export type StatusFilter = "open" | "todo" | "in_progress" | "delayed";
export const NO_PHASE = "__none";

export interface TaskFilters {
  status: StatusFilter;
  phase: string | null; // null = all, NO_PHASE = unphased
  priority: TaskPriority | null;
}

export const DEFAULT_FILTERS: TaskFilters = { status: "open", phase: null, priority: null };

/** Number of secondary filters in effect (status lives on the rail). */
export const secondaryCount = (f: TaskFilters) => (f.phase ? 1 : 0) + (f.priority ? 1 : 0);

export function FilterSheet({
  value,
  onChange,
  onClose,
  resultCount,
}: {
  value: TaskFilters;
  onChange: (f: TaskFilters) => void;
  onClose: () => void;
  resultCount: number;
}) {
  const { phases } = useStore();
  const anyActive = secondaryCount(value) > 0 || value.status !== "open";

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      title="Filters"
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!anyActive} onClick={() => onChange(DEFAULT_FILTERS)} className="flex-1 md:flex-none">
            Reset filters
          </Button>
          <Button onClick={onClose} className="flex-[2] md:ml-auto md:flex-none">
            Show {resultCount} task{resultCount === 1 ? "" : "s"}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <ChipSelect<StatusFilter>
          label="Status"
          value={value.status}
          onChange={(status) => onChange({ ...value, status })}
          options={[
            { value: "open", label: "All open" },
            { value: "todo", label: "Pending" },
            { value: "in_progress", label: "In Progress" },
            { value: "delayed", label: "Delayed" },
          ]}
        />
        <ChipSelect<string | null>
          label="Phase"
          value={value.phase}
          onChange={(phase) => onChange({ ...value, phase })}
          options={[
            { value: null, label: "All phases" },
            ...phases.map((p) => ({ value: p.id as string | null, label: p.title })),
            { value: NO_PHASE, label: "No phase" },
          ]}
        />
        <ChipSelect<TaskPriority | null>
          label="Priority"
          value={value.priority}
          onChange={(priority) => onChange({ ...value, priority })}
          options={[
            { value: null, label: "Any" },
            { value: "high", label: "High" },
            { value: "medium", label: "Medium" },
            { value: "low", label: "Low" },
          ]}
        />
      </div>
    </Sheet>
  );
}
