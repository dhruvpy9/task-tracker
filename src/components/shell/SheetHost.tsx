"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { TaskSheet } from "@/components/tasks/TaskSheet";
import { DelaySheet } from "@/components/tasks/DelaySheet";
import { PhaseSheet } from "@/components/phases/PhaseSheet";

/** Renders whichever sheet is open. Keyed so form state resets per target. */
export function SheetHost() {
  const { sheet, closeSheet } = useUI();
  const { tasks } = useStore();

  // If the task we're looking at was deleted (e.g. by a teammate), close the sheet.
  const missing =
    (sheet.kind === "task" || sheet.kind === "delay") && !tasks.some((t) => t.id === sheet.id);
  useEffect(() => {
    if (missing) closeSheet();
  }, [missing, closeSheet]);

  switch (sheet.kind) {
    case "task": {
      const task = tasks.find((t) => t.id === sheet.id);
      if (!task) return null;
      return <TaskSheet key={`t-${task.id}`} mode={{ kind: "edit", task }} onClose={closeSheet} />;
    }
    case "new-task":
      return <TaskSheet key="new" mode={{ kind: "new", defaults: sheet.defaults }} onClose={closeSheet} />;
    case "delay":
      return <DelaySheet key={`d-${sheet.id}`} id={sheet.id} onClose={closeSheet} />;
    case "phase":
      return <PhaseSheet key={`p-${sheet.id ?? "new"}`} id={sheet.id} onClose={closeSheet} />;
    default:
      return null;
  }
}
