export type DashboardStatsProjects = {
  active_projects: number;
  completed_tasks: number;
  in_progress_tasks: number;
  pending_tasks: number;
  global_progress: string;
  week_tasks: Array<{
    name: string;
    tareas: number;
  }>;
  pie_data: Array<{
    name: string;
    value: number;
  }>;
};
