import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";

export class DeleteProjectCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(data: number): Promise<void> {
    return await this.projectRepository.deleteProject(data);
  }
}
