import type {
  TaskPageModel,
  TaskQueryModel,
} from "../../../domain/models/TaskPageModel";
import type { TaskRepository } from "../../../domain/repositories/task.repository";

export class GetTasksCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(
    query: TaskQueryModel,
    signal?: AbortSignal,
  ): Promise<TaskPageModel> {
    return this.taskRepository.getTasks(query, signal);
  }
}
