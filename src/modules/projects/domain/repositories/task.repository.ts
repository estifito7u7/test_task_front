import { TaskModel } from "../models/TaskModel";
import { TaskMoveProjectModel } from "../models/TaskMoveProjectModel";
import { TaskHistoryModel } from "../models/TaskHistoryModel";

export interface TaskRepository {
  getTasks(): Promise<TaskModel[]>;
  postTask(data: TaskModel): Promise<TaskModel>;
  postTaskDuplicate(data: number): Promise<void>;
  postMoveTaskProject(id: number, data: TaskMoveProjectModel): Promise<void>;
  putTask(data: TaskModel): Promise<TaskModel>;
  deleteTask(data: number): Promise<void>;
  getTaskHistory(data: number): Promise<TaskHistoryModel[]>;
  patchTaskToggleEvidence(id: number, state: boolean): Promise<void>;
}
