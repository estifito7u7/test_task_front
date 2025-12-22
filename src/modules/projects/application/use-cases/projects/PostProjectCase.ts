import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";



export class PostProjectCase {
	constructor(private readonly projectRepository: ProjectRepository) {}

	async execute(data: ProjectModel): Promise<ProjectModel> {
		return await this.projectRepository.postProject(data);
	}
}