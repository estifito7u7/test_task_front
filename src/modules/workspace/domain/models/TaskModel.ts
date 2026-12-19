import type { TaskModel as ProjectTaskModel } from "@/modules/projects/domain/models/TaskModel";

export type TaskModel = ProjectTaskModel & {
  id: number;
  project: number;
  projectName: string;
  columnName: string;
  isOverdue: boolean;
};
