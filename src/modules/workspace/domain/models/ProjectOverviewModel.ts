export type ProjectAttention = "overdue" | "upcoming" | "on_track";

export interface ProjectOverviewModel {
  id: number;
  name: string;
  description: string;
  priority: string;
  endDate: string | null;
  teamSize: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  dueSoonTasks: number;
  nextDueDate: string | null;
  progress: number;
  attention: ProjectAttention;
}

export type ProjectAttentionFilter = "all" | "overdue" | "upcoming";

export interface ProjectOverviewQuery {
  page: number;
  search: string;
  attention: ProjectAttentionFilter;
}

export interface ProjectOverviewPage {
  count: number;
  results: ProjectOverviewModel[];
}
