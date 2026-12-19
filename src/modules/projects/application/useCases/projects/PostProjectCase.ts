import {
  ProjectModel,
  CreateProjectInput,
} from "@/modules/projects/domain/models/ProjectModel";
import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";

export class PostProjectCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(data: CreateProjectInput): Promise<ProjectModel> {
    if (!data.name.trim())
      throw new Error("El nombre del proyecto es obligatorio");
    return await this.projectRepository.postProject(data);
  }
}
