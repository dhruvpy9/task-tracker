import type { Task } from "@/types/db";
import { PRIORITY_META } from "@/lib/status";
import { dayOf, isOverdue } from "@/lib/dates";

export const byPerson = (tasks: Task[], person: string | null) =>
  person ? tasks.filter((t) => t.assignee_id === person) : tasks;

/** Needs attention: delayed, or past due and not done. */
export const needsAttention = (t: Task, today: string) =>
  t.status === "delayed" || (t.status !== "completed" && isOverdue(t.due_date, today));

/**
 * Today = unfinished tasks pinned (is_today) or due today, plus anything
 * completed today. Completed is_today tasks from earlier days drop off.
 */
export const isTodayTask = (t: Task, today: string) =>
  t.status === "completed"
    ? !!t.completed_at && dayOf(t.completed_at) === today
    : t.is_today || t.due_date === today;

export const completedToday = (t: Task, today: string) =>
  t.status === "completed" && !!t.completed_at && dayOf(t.completed_at) === today;

/** Priority first, then earliest due date, then newest. */
export const sortOpen = (a: Task, b: Task) =>
  PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank ||
  (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") ||
  b.created_at.localeCompare(a.created_at);
