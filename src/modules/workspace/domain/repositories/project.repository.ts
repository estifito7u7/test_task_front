import type { ProjectDetailsModel } from "../models/ProjectDetailsModel";
import type {
  ProjectOverviewPage,
  ProjectOverviewQuery,
} from "../models/ProjectOverviewModel";

export interface WorkspaceProjectRepository {
  getProjects(
    query: ProjectOverviewQuery,
    signal?: AbortSignal,
  ): Promise<ProjectOverviewPage>;
  getProjectDetails(
    id: number,
    signal?: AbortSignal,
  ): Promise<ProjectDetailsModel>;
}
