import { ArchivedRepository } from "../../domain/repositories/archived.repository";

export class PostRestoreProjectCase {
  constructor(private readonly archivedRepository: ArchivedRepository) {}

  async execute(id: number): Promise<void> {
    return await this.archivedRepository.postRestoreProject(id);
  }
}
