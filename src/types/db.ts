export type TaskStatus = "todo" | "in_progress" | "delayed" | "completed";
export type TaskPriority = "low" | "medium" | "high";
export type PhaseStatus = "active" | "upcoming" | "completed";

export interface Profile {
  id: string;
  name: string;
  avatar_initials: string;
  color: string;
}

export interface Phase {
  id: string;
  title: string;
  description: string | null;
  status: PhaseStatus;
  sort_order: number;
  target_date: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  phase_id: string | null;
  due_date: string | null;
  is_today: boolean;
  delay_reason: string | null;
  revised_date: string | null;
  completed_at: string | null;
  completed_by: string | null;
  created_at: string;
  updated_at: string;
}

export type TaskInsert = Partial<Omit<Task, "id" | "created_at" | "updated_at">> & {
  title: string;
};
export type TaskUpdate = Partial<Omit<Task, "id" | "created_at" | "updated_at">>;
export type PhaseInsert = Partial<Omit<Phase, "id" | "created_at">> & { title: string };
export type PhaseUpdate = Partial<Omit<Phase, "id" | "created_at">>;
