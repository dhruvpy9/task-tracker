"use client";

import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Initials, Pill, Rail } from "@/components/ui/primitives";

/** Person quick-switcher. Shared across views (the selection persists). */
export function PersonPills({ className }: { className?: string }) {
  const { profiles } = useStore();
  const { person, setPerson } = useUI();
  if (profiles.length < 2) return null;
  return (
    <Rail className={className}>
      <Pill active={person === null} onClick={() => setPerson(null)}>
        Everyone
      </Pill>
      {profiles.map((p) => (
        <Pill key={p.id} active={person === p.id} onClick={() => setPerson(person === p.id ? null : p.id)}>
          <Initials profile={p} size="xs" />
          {p.name}
        </Pill>
      ))}
    </Rail>
  );
}
