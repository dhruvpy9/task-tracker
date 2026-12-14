"use client";

import { useState } from "react";
import { CornerDownLeft, Layers, Plus } from "lucide-react";
import type { TaskInsert } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Avatar, cx } from "@/components/ui/primitives";

/**
 * One-line add: type, Enter. Assignee and phase are tap-to-cycle pills.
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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="mb-2 flex flex-wrap items-center gap-1 rounded-xl border border-line bg-card p-1 focus-within:border-ring"
    >
      <div className="flex min-w-0 flex-1 basis-56 items-center">
        <Plus className="ml-2.5 h-4 w-4 shrink-0 text-muted" />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          aria-label="New task title"
          className="h-11 min-w-0 flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-muted"
        />
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setAssignee(cycle([...profiles.map((p) => p.id), null], effAssignee))}
          className="flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs text-muted hover:bg-subtle hover:text-fg"
          title="Tap to change assignee"
        >
          <Avatar profile={assigneeProfile} />
          <span className="max-w-20 truncate">{assigneeProfile?.name ?? "Unassigned"}</span>
        </button>
        <button
          type="button"
          onClick={() => setPhase(cycle([...openPhases.map((p) => p.id), null], effPhase))}
          className="flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs text-muted hover:bg-subtle hover:text-fg"
          title="Tap to change phase"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="max-w-28 truncate">{phaseObj?.title ?? "No phase"}</span>
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          aria-label="Add task"
          className={cx(
            "flex h-11 w-11 items-center justify-center rounded-lg transition-colors",
            title.trim() ? "bg-fg text-canvas" : "text-muted",
          )}
        >
          <CornerDownLeft className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
