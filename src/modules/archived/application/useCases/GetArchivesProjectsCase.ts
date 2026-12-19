import { ArchivedProjectsPage } from "../../domain/models/ArchivedProjectModel";
import { ArchivedRepository } from "../../domain/repositories/archived.repository";

export class GetArchivesProjectsCase {
  constructor(private readonly archivedRepository: ArchivedRepository) {}

  async execute(
    page: number,
    search: string,
    priority: string,
  ): Promise<ArchivedProjectsPage> {
    return await this.archivedRepository.getArchivesProjects(
      page,
      search,
      priority,
    );
  }
}
