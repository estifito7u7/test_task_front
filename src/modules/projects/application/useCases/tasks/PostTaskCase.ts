import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";

export class PostTaskCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(data: TaskModel): Promise<TaskModel> {
    return await this.taskRepository.postTask(data);
  }
}
