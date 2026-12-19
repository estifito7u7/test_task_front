import { TaskMoveProjectModel } from "@/modules/projects/domain/models/TaskMoveProjectModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";

export class PostMoveTaskProjectCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(id: number, data: TaskMoveProjectModel): Promise<void> {
    return await this.taskRepository.postMoveTaskProject(id, data);
  }
}
