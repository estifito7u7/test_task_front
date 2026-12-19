import {
  ProjectModel,
  CreateProjectInput,
} from "../../domain/models/ProjectModel";
import type { ProjectRepository } from "../../domain/repositories/project.repository";
import { GetProjectsCase } from "../useCases/projects/GetProjectsCase";
import { PostProjectCase } from "../useCases/projects/PostProjectCase";
import { PutProjectCase } from "../useCases/projects/PutProjectCase";
import { DeleteProjectCase } from "../useCases/projects/DeleteProjectCase";
import { GetProjectCase } from "../useCases/projects/GetProjectCase";
import { PostInviteCodeCase } from "../useCases/projects/PostInviteCodeCase";
import { PostJoinCodeCase } from "../useCases/projects/PostJoinCodeCase";
import { CodeModel } from "../../domain/models/CodeModel";
import { GetDashboardProjectsCase } from "../useCases/projects/GetDashboardProjectsCase";
import { DashboardStatsProjects } from "../../domain/models/DashboardStatsProjects";
export class ProjectService {
  private projectHttpRepository: ProjectRepository;
  private getProjectsCase: GetProjectsCase;
  private getProjectCase: GetProjectCase;
  private postProjectCase: PostProjectCase;
  private putProjectCase: PutProjectCase;
  private deleteProjectCase: DeleteProjectCase;
  private postInviteCodeCase: PostInviteCodeCase;
  private postJoinCodeCase: PostJoinCodeCase;
  private getDashboardProjectsCase: GetDashboardProjectsCase;
  constructor(repository: ProjectRepository) {
    this.projectHttpRepository = repository;
    this.getProjectsCase = new GetProjectsCase(this.projectHttpRepository);
    this.getProjectCase = new GetProjectCase(this.projectHttpRepository);
    this.postProjectCase = new PostProjectCase(this.projectHttpRepository);
    this.putProjectCase = new PutProjectCase(this.projectHttpRepository);
    this.deleteProjectCase = new DeleteProjectCase(this.projectHttpRepository);
    this.postInviteCodeCase = new PostInviteCodeCase(
      this.projectHttpRepository,
    );
    this.postJoinCodeCase = new PostJoinCodeCase(this.projectHttpRepository);
    this.getDashboardProjectsCase = new GetDashboardProjectsCase(
      this.projectHttpRepository,
    );
  }

  async getProjects(
    pages: number,
    per_pages: number,
    search: string,
    due?: string,
  ): Promise<ProjectModel[]> {
    const result = await this.getProjectsCase.execute(
      pages,
      per_pages,
      search,
      due,
    );
    return result;
  }
  async getProject(id: number): Promise<ProjectModel> {
    const result = await this.getProjectCase.execute(id);
    return result;
  }
  async postProject(data: CreateProjectInput): Promise<ProjectModel> {
    const result = await this.postProjectCase.execute(data);
    return result;
  }

  async putProject(data: ProjectModel): Promise<ProjectModel> {
    const result = await this.putProjectCase.execute(data);
    return result;
  }

  async deleteProject(data: number): Promise<void> {
    const result = await this.deleteProjectCase.execute(data);
    return result;
  }

  async postInviteCode(code: CodeModel): Promise<CodeModel> {
    const result = await this.postInviteCodeCase.execute(code);
    return result;
  }
  async postJoinCode(code: CodeModel): Promise<CodeModel> {
    const result = await this.postJoinCodeCase.execute(code);
    return result;
  }
  async getDashboardProjects(): Promise<DashboardStatsProjects> {
    const result = await this.getDashboardProjectsCase.execute();
    return result;
  }
}
