"use client";

import { Layers, Plus } from "lucide-react";
import type { PhaseStatus } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { byPerson } from "@/lib/selectors";
import { EmptyState, PageHeader, SectionHeader } from "@/components/ui/primitives";
import { Button } from "@/components/ui/fields";
import { PersonPills } from "@/components/tasks/PersonPills";
import { PhaseCard } from "@/components/phases/PhaseCard";

const SECTIONS: { status: PhaseStatus; title: string }[] = [
  { status: "active", title: "Active" },
  { status: "upcoming", title: "Upcoming" },
  { status: "completed", title: "Completed" },
];

export default function PhasesPage() {
  const { phases, tasks } = useStore();
  const { openPhase, person } = useUI();
  const visibleTasks = byPerson(tasks, person);

  return (
    <>
      <PageHeader
        title="Phases"
        subtitle="What's shipping now and what's next"
        right={
          <Button variant="ghost" onClick={() => openPhase(null)}>
            <Plus className="h-4 w-4" /> New phase
          </Button>
        }
      />
      <PersonPills />

      {phases.length === 0 ? (
        <EmptyState icon={<Layers className="h-5 w-5" />} title="No phases yet" hint="Create one to group your roadmap." />
      ) : (
        SECTIONS.map(({ status, title }) => {
          const group = phases.filter((p) => p.status === status);
          if (!group.length) return null;
          return (
            <section key={status}>
              <SectionHeader title={status === "active" ? "Active phase" : `${title} phases`} count={group.length} />
              <div className="space-y-2">
                {group.map((p, i) => {
                  const globalIdx = phases.findIndex((x) => x.id === p.id);
                  const nextPhase = phases.slice(globalIdx + 1).find((x) => x.status !== "completed");
                  return (
                    <PhaseCard
                      key={p.id}
                      phase={p}
                      tasks={visibleTasks.filter((t) => t.phase_id === p.id)}
                      prevId={group[i - 1]?.id}
                      nextId={group[i + 1]?.id}
                      nextPhase={nextPhase}
                      defaultOpen={status === "active"}
                    />
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
