// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { ProjectRepository } from "../../domain/repositories/project.repository";
import {
  ProjectModel,
  CreateProjectInput,
} from "../../domain/models/ProjectModel";
import { CodeModel } from "../../domain/models/CodeModel";
import { DashboardStatsProjects } from "../../domain/models/DashboardStatsProjects";

export class ProjectHttpRepository implements ProjectRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/projects/";

  async getProjects(
    pages: number,
    per_pages: number,
    search: string,
    due?: string,
  ): Promise<ProjectModel[]> {
    const response: AxiosResponse<ProjectModel[]> = await this.httpClient.get(
      this.basepath,
      {
        params: {
          page: pages,
          perPage: per_pages,
          search: search,
          ...(due ? { due } : {}),
        },
      },
    );
    return response.data;
  }
  async getProject(id: number): Promise<ProjectModel> {
    const url = `${this.basepath}${id}/`;
    const response: AxiosResponse<ProjectModel> =
      await this.httpClient.get(url);
    return response.data;
  }
  async postProject(data: CreateProjectInput): Promise<ProjectModel> {
    const response = await this.httpClient.post<ProjectModel>(
      this.basepath,
      data,
    );
    return response.data;
  }
  async putProject(data: ProjectModel): Promise<ProjectModel> {
    const url = `${this.basepath}${data.id}/`;
    const response = await this.httpClient.put<ProjectModel>(url, data);
    return response.data;
  }
  async deleteProject(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }
  async postInviteCode(code: CodeModel): Promise<CodeModel> {
    const url = `${this.basepath}invite-by-code/`;
    const response = await this.httpClient.post<CodeModel>(url, code);
    return response.data;
  }
  async postJoinCode(code: CodeModel): Promise<CodeModel> {
    const url = `${this.basepath}join-by-code/`;
    const response = await this.httpClient.post<CodeModel>(url, code);
    return response.data;
  }

  async getDashboardProjects(): Promise<DashboardStatsProjects> {
    const url = `${this.basepath}dashboard-stats-projects/`;
    const response = await this.httpClient.get<DashboardStatsProjects>(url);
    return response.data;
  }
}
