"use client";

import { Layers, Plus } from "lucide-react";
import type { PhaseStatus } from "@/types/db";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { byPerson } from "@/lib/selectors";
import { EmptyState, PageTitle, SectionLabel } from "@/components/ui/primitives";
import { Button } from "@/components/ui/fields";
import { PersonPills } from "@/components/tasks/PersonPills";
import { PhaseCard } from "@/components/phases/PhaseCard";
import { usePageGate } from "@/components/shell/usePageGate";

const SECTIONS: { status: PhaseStatus; title: string }[] = [
  { status: "active", title: "Active" },
  { status: "upcoming", title: "Upcoming" },
  { status: "completed", title: "Completed" },
];

export default function PhasesPage() {
  const { phases, tasks } = useStore();
  const { openPhase, person } = useUI();
  const gate = usePageGate();
  const visibleTasks = byPerson(tasks, person);
  const activeCount = phases.filter((p) => p.status === "active").length;

  const newPhase = (
    <Button variant="ghost" onClick={() => openPhase(null)} className="h-11 md:h-9">
      <Plus className="h-4 w-4" /> New phase
    </Button>
  );

  return (
    <>
      <PageTitle
        title="Phases"
        subtitle={`${activeCount} active · ${phases.length} total`}
        right={gate ? undefined : phases.length > 0 ? newPhase : undefined}
      />
      {gate ?? (
        <>
          {phases.length > 0 && <PersonPills className="mb-2" />}

          {phases.length === 0 ? (
            <EmptyState
              icon={<Layers className="h-5 w-5" />}
              title="Map out your roadmap"
              hint="Phases group tasks into milestones and track progress toward each one."
              action={
                <Button onClick={() => openPhase(null)}>
                  <Plus className="h-4 w-4" /> Create first phase
                </Button>
              }
            />
          ) : (
            SECTIONS.map(({ status, title }) => {
              const group = phases.filter((p) => p.status === status);
              if (!group.length) return null;
              return (
                <section key={status} className="anim-rise">
                  <SectionLabel count={group.length}>{title}</SectionLabel>
                  <div className="space-y-2.5">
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
      )}
    </>
  );
}
