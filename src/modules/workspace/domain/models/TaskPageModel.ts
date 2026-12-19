import type { TaskModel } from "./TaskModel";
import type { TaskFiltersModel } from "./TaskFiltersModel";

export interface TaskSummaryModel {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}
export interface TaskPageModel {
  count: number;
  next: string | null;
  previous: string | null;
  results: TaskModel[];
  summary: TaskSummaryModel;
  projects: { id: number; name: string }[];
}
export type TaskQueryModel = TaskFiltersModel & { page: number };
