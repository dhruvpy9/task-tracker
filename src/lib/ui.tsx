"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { TaskInsert } from "@/types/db";

export type SheetState =
  | { kind: "none" }
  | { kind: "task"; id: string }
  | { kind: "new-task"; defaults: Partial<TaskInsert> }
  | { kind: "delay"; id: string }
  | { kind: "phase"; id: string | null };

interface UI {
  sheet: SheetState;
  openTask: (id: string) => void;
  openNewTask: (defaults?: Partial<TaskInsert>) => void;
  openDelay: (id: string) => void;
  openPhase: (id: string | null) => void;
  closeSheet: () => void;
  /** Person filter shared by all views. null = everyone. */
  person: string | null;
  setPerson: (id: string | null) => void;
  /** Defaults the `N` shortcut / FAB use for the current view. */
  newTaskDefaults: Partial<TaskInsert>;
  setNewTaskDefaults: (d: Partial<TaskInsert>) => void;
}

const UIContext = createContext<UI | null>(null);

export function useUI(): UI {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetState>({ kind: "none" });
  const [person, setPerson] = useState<string | null>(null);
  const [newTaskDefaults, setNewTaskDefaults] = useState<Partial<TaskInsert>>({});

  const openNewTask = useCallback(
    (defaults?: Partial<TaskInsert>) =>
      setSheet({ kind: "new-task", defaults: defaults ?? newTaskDefaults }),
    [newTaskDefaults],
  );

  // Desktop shortcut: N = new task (Esc is handled by the dialog itself).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (sheet.kind !== "none" || document.querySelector('[role="dialog"]')) return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        openNewTask();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet.kind, openNewTask]);

  const value = useMemo<UI>(
    () => ({
      sheet,
      openTask: (id) => setSheet({ kind: "task", id }),
      openNewTask,
      openDelay: (id) => setSheet({ kind: "delay", id }),
      openPhase: (id) => setSheet({ kind: "phase", id }),
      closeSheet: () => setSheet({ kind: "none" }),
      person,
      setPerson,
      newTaskDefaults,
      setNewTaskDefaults,
    }),
    [sheet, openNewTask, person, newTaskDefaults],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
