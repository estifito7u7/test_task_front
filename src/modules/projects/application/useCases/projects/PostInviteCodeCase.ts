import { CodeModel } from "@/modules/projects/domain/models/CodeModel";
import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";

export class PostInviteCodeCase {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(code: CodeModel): Promise<CodeModel> {
    return await this.projectRepository.postInviteCode(code);
  }
}
