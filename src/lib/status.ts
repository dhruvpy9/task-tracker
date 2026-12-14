import type { PhaseStatus, TaskPriority, TaskStatus } from "@/types/db";

export const STATUS_META: Record<TaskStatus, { label: string; text: string; soft: string }> = {
  todo: { label: "Pending", text: "text-muted", soft: "bg-fill" },
  in_progress: { label: "In Progress", text: "text-blue", soft: "bg-blue-soft" },
  delayed: { label: "Delayed", text: "text-amber", soft: "bg-amber-soft" },
  completed: { label: "Completed", text: "text-green", soft: "bg-green-soft" },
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
