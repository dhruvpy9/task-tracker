"use client";

import { useEffect } from "react";
import type { TaskInsert } from "@/types/db";
import { useUI } from "@/lib/ui";

/** Tell the FAB / `N` shortcut what a new task in this view should default to. */
export function useViewDefaults(defaults: Partial<TaskInsert>) {
  const { setNewTaskDefaults } = useUI();
  const key = JSON.stringify(defaults);
  useEffect(() => {
    setNewTaskDefaults(JSON.parse(key));
    return () => setNewTaskDefaults({});
  }, [key, setNewTaskDefaults]);
}
