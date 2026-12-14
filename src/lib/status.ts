import type { PhaseStatus, TaskPriority, TaskStatus } from "@/types/db";

export const STATUS_META: Record<TaskStatus, { label: string; pill: string; dot: string }> = {
  todo: { label: "Pending", pill: "bg-pending-bg text-pending-fg", dot: "bg-muted" },
  in_progress: { label: "In Progress", pill: "bg-progress-bg text-progress-fg", dot: "bg-progress-fg" },
  delayed: { label: "Delayed", pill: "bg-delayed-bg text-delayed-fg", dot: "bg-delayed-fg" },
  completed: { label: "Completed", pill: "bg-done-bg text-done-fg", dot: "bg-done-fg" },
};

export const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "delayed", "completed"];

export const PRIORITY_META: Record<TaskPriority, { label: string; rank: number }> = {
  high: { label: "High", rank: 0 },
  medium: { label: "Medium", rank: 1 },
  low: { label: "Low", rank: 2 },
};

export const PHASE_STATUS_LABEL: Record<PhaseStatus, string> = {
  active: "Active",
  upcoming: "Upcoming",
  completed: "Completed",
};
