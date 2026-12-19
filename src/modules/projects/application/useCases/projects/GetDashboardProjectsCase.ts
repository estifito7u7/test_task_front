import { DashboardStatsProjects } from "@/modules/projects/domain/models/DashboardStatsProjects";
import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";

export class GetDashboardProjectsCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(): Promise<DashboardStatsProjects> {
    return await this.projectRepository.getDashboardProjects();
  }
}
