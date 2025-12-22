import { AxiosResponse } from "axios";
import { ProjectModel } from "../models/ProjectModel";
import { CodeModel } from "../models/CodeModel";
import { DashboardStatsProjects } from "../models/DashboarStatsProjects";


export interface ProjectRepository {
	getProjects(pages: number, per_pages: number, search: string): Promise<ProjectModel[]>;
	getProject(id: number): Promise<ProjectModel>;
	postProject(data: ProjectModel): Promise<ProjectModel>;
	putProject(data: ProjectModel): Promise<ProjectModel>;
	deleteProject(data: number): Promise<AxiosResponse>;
	postInviteCode(code: CodeModel): Promise<CodeModel>;
	postJoinCode(code: CodeModel): Promise<CodeModel>;
	getDashboardProjects(): Promise<DashboardStatsProjects>;
}
