import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";

export class PostTaskDuplicateCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(data: number): Promise<void> {
    return await this.taskRepository.postTaskDuplicate(data);
  }
}
