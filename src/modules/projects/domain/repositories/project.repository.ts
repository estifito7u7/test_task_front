import { ProjectModel, CreateProjectInput } from "../models/ProjectModel";
import { CodeModel } from "../models/CodeModel";
import { DashboardStatsProjects } from "../models/DashboardStatsProjects";

export interface ProjectRepository {
  getProjects(
    pages: number,
    per_pages: number,
    search: string,
    due?: string,
  ): Promise<ProjectModel[]>;
  getProject(id: number): Promise<ProjectModel>;
  postProject(data: CreateProjectInput): Promise<ProjectModel>;
  putProject(data: ProjectModel): Promise<ProjectModel>;
  deleteProject(data: number): Promise<void>;
  postInviteCode(code: CodeModel): Promise<CodeModel>;
  postJoinCode(code: CodeModel): Promise<CodeModel>;
  getDashboardProjects(): Promise<DashboardStatsProjects>;
}
