import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { TagRepository } from "@/modules/projects/domain/repositories/tag.repository";

export class GetTagsCase {
  constructor(private readonly tagRepository: TagRepository) {}

  async execute(id: number): Promise<TagModel[]> {
    return await this.tagRepository.getTags(id);
  }
}
