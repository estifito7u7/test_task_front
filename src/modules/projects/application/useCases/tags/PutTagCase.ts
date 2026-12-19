import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { TagRepository } from "@/modules/projects/domain/repositories/tag.repository";

export class PutTagCase {
  constructor(private readonly tagRepository: TagRepository) {}

  async execute(data: TagModel): Promise<TagModel> {
    return await this.tagRepository.putTag(data);
  }
}
