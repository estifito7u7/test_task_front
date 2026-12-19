import { ArchivedProjectsPage } from "../../domain/models/ArchivedProjectModel";
import type { ArchivedRepository } from "../../domain/repositories/archived.repository";
import { GetArchivesProjectsCase } from "../useCases/GetArchivesProjectsCase";
import { PostRestoreProjectCase } from "../useCases/PostRestoreProjectCase";

export class ArchivedService {
  private archivedHttpRepository: ArchivedRepository;
  private getArchivesProjectsCase: GetArchivesProjectsCase;
  private postRestoreProjectCase: PostRestoreProjectCase;

  constructor(repository: ArchivedRepository) {
    this.archivedHttpRepository = repository;
    this.getArchivesProjectsCase = new GetArchivesProjectsCase(
      this.archivedHttpRepository,
    );
    this.postRestoreProjectCase = new PostRestoreProjectCase(
      this.archivedHttpRepository,
    );
  }

  async getArchivesProjects(
    page: number,
    search: string,
    priority: string,
  ): Promise<ArchivedProjectsPage> {
    const result = await this.getArchivesProjectsCase.execute(
      page,
      search,
      priority,
    );
    return result;
  }
  async postRestoreProject(id: number): Promise<void> {
    const result = await this.postRestoreProjectCase.execute(id);
    return result;
  }
}
