
import { AxiosResponse } from "axios";
import { ProjectModel } from "../../domain/models/ProjectModel";
import { ProjectHttpRepository } from "../../infrastructure/http/ProjectHttpRepository";
import { GetProjectsCase } from "../use-cases/projects/GetProjectsCase";
import { PostProjectCase } from "../use-cases/projects/PostProjectCase";
import { PutProjectCase } from "../use-cases/projects/PutProjectCase";
import { DeleteProjectCase } from "../use-cases/projects/DeleteProjectCase";
import { GetProjectCase } from "../use-cases/projects/GetProjectCase";
import { PostInviteCodeCase } from "../use-cases/projects/PostInviteCodeCase";
import { PostJoinCodeCase } from "../use-cases/projects/PostJoinCodeCase";
import { CodeModel } from "../../domain/models/CodeModel";
import { GetDashboardProjectsCase } from "../use-cases/projects/GetDashboardProjectsCase";
import { DashboardStatsProjects } from "../../domain/models/DashboarStatsProjects";
class ProjectService {
	private projectHttpRepository: ProjectHttpRepository;
	private getProjectsCase: GetProjectsCase;
	private getProjectCase: GetProjectCase;
	private postProjectCase: PostProjectCase;
	private putProjectCase: PutProjectCase;
	private deleteProjectCase: DeleteProjectCase;
	private postInviteCodeCase: PostInviteCodeCase;
	private postJoinCodeCase: PostJoinCodeCase;
	private getDashboardProjectsCase: GetDashboardProjectsCase;
	constructor() {
		this.projectHttpRepository = new ProjectHttpRepository();
		this.getProjectsCase = new GetProjectsCase(this.projectHttpRepository);
		this.getProjectCase = new GetProjectCase(this.projectHttpRepository);
		this.postProjectCase = new PostProjectCase(this.projectHttpRepository);
		this.putProjectCase = new PutProjectCase(this.projectHttpRepository);
		this.deleteProjectCase = new DeleteProjectCase(this.projectHttpRepository);
		this.postInviteCodeCase = new PostInviteCodeCase(this.projectHttpRepository);
		this.postJoinCodeCase = new PostJoinCodeCase(this.projectHttpRepository);
		this.getDashboardProjectsCase = new GetDashboardProjectsCase(this.projectHttpRepository);
	}

	async getProjects(pages: number, per_pages: number, search: string): Promise<ProjectModel[]> {
		const result = await this.getProjectsCase.execute(pages, per_pages, search);
		return result;
	}
	async getProject(id: number): Promise<ProjectModel> {
		const result = await this.getProjectCase.execute(id);
		return result;
	}
	async postProject(data: ProjectModel): Promise<ProjectModel> {
		const result = await this.postProjectCase.execute(data);
		return result;
	}

	async putProject(data: ProjectModel): Promise<ProjectModel> {
		const result = await this.putProjectCase.execute(data);
		return result;
	}

	async deleteProject(data: number): Promise<AxiosResponse> {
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

const projectService = new ProjectService();
export default projectService;
