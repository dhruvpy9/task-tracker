"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";
import type {
  Phase,
  PhaseInsert,
  PhaseUpdate,
  Profile,
  Task,
  TaskInsert,
  TaskUpdate,
} from "@/types/db";

type Status = "loading" | "ready" | "error" | "no-profile";
export type LiveState = "connecting" | "live" | "offline";

interface Store {
  status: Status;
  /** Realtime connection state, for the sync indicator. */
  live: LiveState;
  error: string | null;
  me: Profile | null;
  profiles: Profile[];
  phases: Phase[]; // sorted by sort_order
  tasks: Task[];
  profileById: (id: string | null) => Profile | undefined;
  phaseById: (id: string | null) => Phase | undefined;
  createTask: (input: TaskInsert) => Promise<void>;
  updateTask: (id: string, patch: TaskUpdate) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  createPhase: (input: PhaseInsert) => Promise<void>;
  updatePhase: (id: string, patch: PhaseUpdate) => Promise<void>;
  deletePhase: (id: string) => Promise<void>;
  swapPhases: (a: string, b: string) => Promise<void>;
  moveOpenTasks: (from: string, to: string) => Promise<number>;
  toast: string | null;
  dismissToast: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

const sortPhases = (list: Phase[]) =>
  [...list].sort(
    (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
  );

function upsert<T extends { id: string }>(list: T[], row: T): T[] {
  const i = list.findIndex((r) => r.id === row.id);
  if (i === -1) return [...list, row];
  const next = list.slice();
  next[i] = row;
  return next;
}

/** Mirror the DB completion trigger locally so optimistic UI is accurate. */
function applyTaskPatch(task: Task, patch: TaskUpdate, meId: string | null): Task {
  const next: Task = { ...task, ...patch };
  if (patch.status && patch.status !== task.status) {
    if (patch.status === "completed") {
      next.completed_at = new Date().toISOString();
      next.completed_by = meId;
    } else {
      next.completed_at = null;
      next.completed_by = null;
    }
  }
  return next;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [live, setLive] = useState<LiveState>("connecting");

  // Refs so async handlers always see the latest values for rollback.
  const tasksRef = useRef(tasks);
  const phasesRef = useRef(phases);
  const meRef = useRef(me);
  useEffect(() => {
    tasksRef.current = tasks;
    phasesRef.current = phases;
    meRef.current = me;
  }, [tasks, phases, me]);

  const fail = useCallback((msg: string) => setToast(msg), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadAll = useCallback(async () => {
    const [{ data: userData }, p, ph, t] = await Promise.all([
      getSupabase().auth.getUser(),
      getSupabase().from("profiles").select("*").order("name"),
      getSupabase().from("phases").select("*").order("sort_order"),
      getSupabase().from("tasks").select("*").order("created_at", { ascending: false }),
    ]);
    const err = p.error ?? ph.error ?? t.error;
    if (err) {
      setError(err.message);
      setStatus("error");
      return;
    }
    const profs = (p.data ?? []) as Profile[];
    const mine = profs.find((x) => x.id === userData.user?.id) ?? null;
    setProfiles(profs);
    setPhases(sortPhases((ph.data ?? []) as Phase[]));
    setTasks((t.data ?? []) as Task[]);
    setMe(mine);
    setStatus(mine ? "ready" : "no-profile");
  }, []);

  // Initial load + realtime subscription. Re-fetch on (re)subscribe so nothing
  // is missed while the socket was down (e.g. phone was locked).
  useEffect(() => {
    const sb = getSupabase();
    let first = true;
    const channel = sb
      .channel("tracker")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        (payload: RealtimePostgresChangesPayload<Task>) => {
          if (payload.eventType === "DELETE") {
            const id = (payload.old as Partial<Task>).id;
            if (id) setTasks((l) => l.filter((x) => x.id !== id));
          } else {
            setTasks((l) => upsert(l, payload.new as Task));
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "phases" },
        (payload: RealtimePostgresChangesPayload<Phase>) => {
          if (payload.eventType === "DELETE") {
            const id = (payload.old as Partial<Phase>).id;
            if (id) setPhases((l) => l.filter((x) => x.id !== id));
          } else {
            setPhases((l) => sortPhases(upsert(l, payload.new as Phase)));
          }
        },
      )
      .subscribe((s) => {
        setLive(s === "SUBSCRIBED" ? "live" : s === "CLOSED" || s === "CHANNEL_ERROR" || s === "TIMED_OUT" ? "offline" : "connecting");
        if (s === "SUBSCRIBED") {
          if (!first) void loadAll();
          first = false;
        }
      });

    // loadAll only sets state after awaiting the network, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll();

    const onVisible = () => {
      if (document.visibilityState === "visible") void loadAll();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void sb.removeChannel(channel);
    };
  }, [loadAll]);

  // ---------------------------------------------------------------- tasks
  const createTask = useCallback(
    async (input: TaskInsert) => {
      const now = new Date().toISOString();
      const id = crypto.randomUUID();
      const optimistic: Task = {
        id,
        title: input.title,
        notes: input.notes ?? null,
        status: input.status ?? "todo",
        priority: input.priority ?? "medium",
        assignee_id: input.assignee_id ?? null,
        phase_id: input.phase_id ?? null,
        due_date: input.due_date ?? null,
        is_today: input.is_today ?? false,
        delay_reason: input.delay_reason ?? null,
        revised_date: input.revised_date ?? null,
        completed_at: input.status === "completed" ? now : null,
        completed_by: input.status === "completed" ? (meRef.current?.id ?? null) : null,
        created_at: now,
        updated_at: now,
      };
      setTasks((l) => [optimistic, ...l]);
      const { data, error } = await getSupabase()
        .from("tasks")
        .insert({ ...input, id })
        .select()
        .single();
      if (error) {
        setTasks((l) => l.filter((x) => x.id !== id));
        fail(`Couldn't add task: ${error.message}`);
        return;
      }
      setTasks((l) => upsert(l, data as Task));
    },
    [fail],
  );

  const updateTask = useCallback(
    async (id: string, patch: TaskUpdate) => {
      const prev = tasksRef.current.find((x) => x.id === id);
      if (!prev) return;
      setTasks((l) => l.map((x) => (x.id === id ? applyTaskPatch(x, patch, meRef.current?.id ?? null) : x)));
      const { data, error } = await getSupabase().from("tasks").update(patch).eq("id", id).select().single();
      if (error) {
        setTasks((l) => l.map((x) => (x.id === id ? prev : x)));
        fail(`Couldn't save: ${error.message}`);
        return;
      }
      setTasks((l) => upsert(l, data as Task));
    },
    [fail],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const prev = tasksRef.current.find((x) => x.id === id);
      if (!prev) return;
      setTasks((l) => l.filter((x) => x.id !== id));
      const { error } = await getSupabase().from("tasks").delete().eq("id", id);
      if (error) {
        setTasks((l) => upsert(l, prev));
        fail(`Couldn't delete: ${error.message}`);
      }
    },
    [fail],
  );

  // ---------------------------------------------------------------- phases
  const createPhase = useCallback(
    async (input: PhaseInsert) => {
      const id = crypto.randomUUID();
      const sort_order =
        input.sort_order ?? Math.max(-1, ...phasesRef.current.map((p) => p.sort_order)) + 1;
      const optimistic: Phase = {
        id,
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? "upcoming",
        sort_order,
        target_date: input.target_date ?? null,
        created_at: new Date().toISOString(),
      };
      setPhases((l) => sortPhases([...l, optimistic]));
      const { data, error } = await getSupabase()
        .from("phases")
        .insert({ ...input, id, sort_order })
        .select()
        .single();
      if (error) {
        setPhases((l) => l.filter((x) => x.id !== id));
        fail(`Couldn't create phase: ${error.message}`);
        return;
      }
      setPhases((l) => sortPhases(upsert(l, data as Phase)));
    },
    [fail],
  );

  const updatePhase = useCallback(
    async (id: string, patch: PhaseUpdate) => {
      const prev = phasesRef.current.find((x) => x.id === id);
      if (!prev) return;
      setPhases((l) => sortPhases(l.map((x) => (x.id === id ? { ...x, ...patch } : x))));
      const { data, error } = await getSupabase().from("phases").update(patch).eq("id", id).select().single();
      if (error) {
        setPhases((l) => sortPhases(l.map((x) => (x.id === id ? prev : x))));
        fail(`Couldn't save phase: ${error.message}`);
        return;
      }
      setPhases((l) => sortPhases(upsert(l, data as Phase)));
    },
    [fail],
  );

  const deletePhase = useCallback(
    async (id: string) => {
      const prevPhases = phasesRef.current;
      const prevTasks = tasksRef.current;
      setPhases((l) => l.filter((x) => x.id !== id));
      setTasks((l) => l.map((t) => (t.phase_id === id ? { ...t, phase_id: null } : t)));
      const { error } = await getSupabase().from("phases").delete().eq("id", id);
      if (error) {
        setPhases(prevPhases);
        setTasks(prevTasks);
        fail(`Couldn't delete phase: ${error.message}`);
      }
    },
    [fail],
  );

  /** Swap two phases' positions in display order; renumbers to keep orders unique. */
  const swapPhases = useCallback(
    async (a: string, b: string) => {
      const list = phasesRef.current;
      const i = list.findIndex((p) => p.id === a);
      const j = list.findIndex((p) => p.id === b);
      if (i === -1 || j === -1 || i === j) return;
      const reordered = list.slice();
      [reordered[i], reordered[j]] = [reordered[j], reordered[i]];
      const renumbered = reordered.map((p, idx) => ({ ...p, sort_order: idx }));
      const changed = renumbered.filter(
        (p) => list.find((o) => o.id === p.id)?.sort_order !== p.sort_order,
      );
      setPhases(renumbered);
      const results = await Promise.all(
        changed.map((p) => getSupabase().from("phases").update({ sort_order: p.sort_order }).eq("id", p.id)),
      );
      const err = results.find((r) => r.error)?.error;
      if (err) {
        setPhases(list);
        fail(`Couldn't reorder: ${err.message}`);
      }
    },
    [fail],
  );

  const moveOpenTasks = useCallback(
    async (from: string, to: string) => {
      const prev = tasksRef.current;
      setTasks((l) =>
        l.map((t) => (t.phase_id === from && t.status !== "completed" ? { ...t, phase_id: to } : t)),
      );
      const { data, error } = await getSupabase().rpc("move_open_tasks", { from_phase: from, to_phase: to });
      if (error) {
        setTasks(prev);
        fail(`Couldn't move tasks: ${error.message}`);
        return 0;
      }
      return (data as number) ?? 0;
    },
    [fail],
  );

  const value = useMemo<Store>(() => {
    const pMap = new Map(profiles.map((p) => [p.id, p]));
    const phMap = new Map(phases.map((p) => [p.id, p]));
    return {
      status,
      live,
      error,
      me,
      profiles,
      phases,
      tasks,
      profileById: (id) => (id ? pMap.get(id) : undefined),
      phaseById: (id) => (id ? phMap.get(id) : undefined),
      createTask,
      updateTask,
      deleteTask,
      createPhase,
      updatePhase,
      deletePhase,
      swapPhases,
      moveOpenTasks,
      toast,
      dismissToast: () => setToast(null),
    };
  }, [
    status, live, error, me, profiles, phases, tasks, toast,
    createTask, updateTask, deleteTask, createPhase, updatePhase, deletePhase, swapPhases, moveOpenTasks,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
