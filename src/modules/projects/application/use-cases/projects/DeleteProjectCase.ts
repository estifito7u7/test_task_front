import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";
import { AxiosResponse } from "axios";


export class DeleteProjectCase {
	constructor(private readonly projectRepository: ProjectRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.projectRepository.deleteProject(data);
	}
}