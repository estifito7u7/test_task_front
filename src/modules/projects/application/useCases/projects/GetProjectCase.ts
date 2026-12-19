import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";

export class GetProjectCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(id: number): Promise<ProjectModel> {
    return await this.projectRepository.getProject(id);
  }
}
