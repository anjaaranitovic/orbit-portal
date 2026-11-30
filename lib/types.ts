export type TaskStatus = "todo" | "doing" | "done";
export const TASK_STATUSES: TaskStatus[] = ["todo", "doing", "done"];
export const TASK_LABEL: Record<TaskStatus, string> = { todo: "To do", doing: "In progress", done: "Done" };

export interface Client {
  id: string;
  created_at: string;
  name: string;
  company: string | null;
  email: string | null;
  hourly_rate: number;
  status: "active" | "paused";
}

export interface Task {
  id: string;
  client_id: string;
  created_at: string;
  title: string;
  status: TaskStatus;
  due_date: string | null;
  completed_at: string | null;
}

export interface TimeEntry {
  id: string;
  client_id: string;
  task_id: string | null;
  worked_on: string;
  minutes: number;
  note: string | null;
}

/** Shape returned by every form Server Action (used with useActionState). */
export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}
