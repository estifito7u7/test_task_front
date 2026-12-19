import { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";
import { ArchivedRepository } from "../../domain/repositories/archived.repository";



export class GetArchivesProjectsCase {
	constructor(private readonly archivedRepository: ArchivedRepository) {}

	async execute(): Promise<ArchivedProjectModel[]> {
		return await this.archivedRepository.getArchivesProjects();
	}
}