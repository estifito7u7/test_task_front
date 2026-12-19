import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";

export class GetTasksCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(): Promise<TaskModel[]> {
    return await this.taskRepository.getTasks();
  }
}
