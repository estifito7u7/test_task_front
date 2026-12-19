import type { ProjectDetailsModel } from "../../domain/models/ProjectDetailsModel";
import type {
  ProjectOverviewPage,
  ProjectOverviewQuery,
} from "../../domain/models/ProjectOverviewModel";
import type { WorkspaceProjectRepository } from "../../domain/repositories/project.repository";

export class WorkspaceProjectsService {
  constructor(private readonly repository: WorkspaceProjectRepository) {}

  getProjects(
    query: ProjectOverviewQuery,
    signal?: AbortSignal,
  ): Promise<ProjectOverviewPage> {
    return this.repository.getProjects(query, signal);
  }

  getProjectDetails(
    id: number,
    signal?: AbortSignal,
  ): Promise<ProjectDetailsModel> {
    return this.repository.getProjectDetails(id, signal);
  }
}
