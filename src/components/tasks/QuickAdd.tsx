"use client";

import { useState } from "react";
import { ArrowUp, Layers } from "lucide-react";
import type { TaskInsert } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Initials, cx } from "@/components/ui/primitives";

/**
 * One-line add: type, Enter. Assignee and phase are tap-to-cycle chips.
 */
export function QuickAdd({ defaults, placeholder }: { defaults: Partial<TaskInsert>; placeholder: string }) {
  const { profiles, phases, me, createTask, profileById, phaseById } = useStore();
  const { person } = useUI();
  const openPhases = phases.filter((p) => p.status !== "completed");
  const activePhase = openPhases.find((p) => p.status === "active") ?? openPhases[0];

  const [title, setTitle] = useState("");
  // undefined = "follow the default"; null = explicitly none
  const [assignee, setAssignee] = useState<string | null | undefined>(undefined);
  const [phase, setPhase] = useState<string | null | undefined>(undefined);

  const effAssignee = assignee === undefined ? (person ?? me?.id ?? null) : assignee;
  const effPhase = phase === undefined ? (activePhase?.id ?? null) : phase;

  const cycle = <T,>(list: T[], cur: T): T => list[(list.indexOf(cur) + 1) % list.length];

  const submit = () => {
    const t = title.trim();
    if (!t) return;
    void createTask({ ...defaults, title: t, assignee_id: effAssignee, phase_id: effPhase });
    setTitle("");
  };

  const assigneeProfile = profileById(effAssignee);
  const phaseObj = phaseById(effPhase);
  const ready = title.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="rounded-2xl border border-line bg-card shadow-card transition-[box-shadow,border-color] focus-within:border-line-strong focus-within:ring-4 focus-within:ring-fill"
    >
      <div className="flex items-center gap-2 pl-4 pr-1.5">
        <span className="h-[18px] w-[18px] shrink-0 rounded-full border-[1.75px] border-dashed border-faint" aria-hidden />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          aria-label="New task title"
          enterKeyHint="done"
          className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint md:text-[15px]"
        />
        <button
          type="submit"
          disabled={!ready}
          aria-label="Add task"
          className={cx(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-90",
            ready ? "bg-fg text-canvas" : "bg-fill text-faint",
          )}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
      <div className="rail flex items-center gap-1 overflow-x-auto border-t border-line px-2 py-1">
        <button
          type="button"
          onClick={() => setAssignee(cycle([...profiles.map((p) => p.id), null], effAssignee))}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] text-muted transition active:scale-95 hover:bg-fill hover:text-fg"
          title="Tap to change assignee"
        >
          <Initials profile={assigneeProfile} size="xs" />
          {assigneeProfile?.name ?? "Unassigned"}
        </button>
        <button
          type="button"
          onClick={() => setPhase(cycle([...openPhases.map((p) => p.id), null], effPhase))}
          className="flex h-9 min-w-0 shrink items-center gap-1.5 rounded-full px-2.5 text-[12.5px] text-muted transition active:scale-95 hover:bg-fill hover:text-fg"
          title="Tap to change phase"
        >
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{phaseObj?.title ?? "No phase"}</span>
        </button>
      </div>
    </form>
  );
}
