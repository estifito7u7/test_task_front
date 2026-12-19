import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";

export class GetProjectsCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(
    pages: number,
    per_pages: number,
    search: string,
    due?: string,
  ): Promise<ProjectModel[]> {
    return await this.projectRepository.getProjects(
      pages,
      per_pages,
      search,
      due,
    );
  }
}
