"use client";

import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Avatar, Chip } from "@/components/ui/primitives";

export function PersonPills() {
  const { profiles } = useStore();
  const { person, setPerson } = useUI();
  if (profiles.length < 2) return null;
  return (
    <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
      <Chip active={person === null} onClick={() => setPerson(null)}>
        All
      </Chip>
      {profiles.map((p) => (
        <Chip key={p.id} active={person === p.id} onClick={() => setPerson(person === p.id ? null : p.id)}>
          <Avatar profile={p} />
          {p.name}
        </Chip>
      ))}
    </div>
  );
}
