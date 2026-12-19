import { TagRepository } from "@/modules/projects/domain/repositories/tag.repository";

export class DeleteTagCase {
  constructor(private readonly tagRepository: TagRepository) {}

  async execute(data: number): Promise<void> {
    return await this.tagRepository.deleteTag(data);
  }
}
