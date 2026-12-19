import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";

export class PatchTaskToggleEvidenceCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(id: number, state: boolean): Promise<void> {
    return await this.taskRepository.patchTaskToggleEvidence(id, state);
  }
}
