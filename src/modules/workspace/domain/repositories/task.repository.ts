import type { TaskPageModel, TaskQueryModel } from "../models/TaskPageModel";

export interface TaskRepository {
  getTasks(query: TaskQueryModel, signal?: AbortSignal): Promise<TaskPageModel>;
}
