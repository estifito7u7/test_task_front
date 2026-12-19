import HttpClient from "@/core/api/Http";
import type { ProjectDetailsModel } from "../../domain/models/ProjectDetailsModel";
import type {
  ProjectOverviewPage,
  ProjectOverviewQuery,
} from "../../domain/models/ProjectOverviewModel";
import type { WorkspaceProjectRepository } from "../../domain/repositories/project.repository";

export class WorkspaceProjectHttpRepository
  implements WorkspaceProjectRepository
{
  constructor(private readonly httpClient = HttpClient) {}

  async getProjects(
    query: ProjectOverviewQuery,
    signal?: AbortSignal,
  ): Promise<ProjectOverviewPage> {
    const { page, search, attention } = query;
    const response = await this.httpClient.get<ProjectOverviewPage>(
      "api/workspace/projects/",
      {
        params: {
          page,
          search,
          active: true,
          ...(attention !== "all" ? { attention } : {}),
        },
        signal,
      },
    );
    return response.data;
  }

  async getProjectDetails(
    id: number,
    signal?: AbortSignal,
  ): Promise<ProjectDetailsModel> {
    const response = await this.httpClient.get<ProjectDetailsModel>(
      `api/workspace/projects/${id}/details/`,
      { signal },
    );
    return response.data;
  }
}
