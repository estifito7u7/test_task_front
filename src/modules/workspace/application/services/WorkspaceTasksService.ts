import { GetTasksCase } from "../useCases/tasks/GetTasksCase";
import type { TaskRepository } from "../../domain/repositories/task.repository";
import type { TaskQueryModel } from "../../domain/models/TaskPageModel";

export class WorkspaceTasksService {
  private readonly getTasksCase: GetTasksCase;

  constructor(taskRepository: TaskRepository) {
    this.getTasksCase = new GetTasksCase(taskRepository);
  }

  getTasks(query: TaskQueryModel, signal?: AbortSignal) {
    return this.getTasksCase.execute(query, signal);
  }
}
