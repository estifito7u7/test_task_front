import { TagModel } from "../../domain/models/TagModel";
import { GetTagsCase } from "../useCases/tags/GetTagsCase";
import { PostTagCase } from "../useCases/tags/PostTagCase";
import { PutTagCase } from "../useCases/tags/PutTagCase";
import { DeleteTagCase } from "../useCases/tags/DeleteTagCase";
import type { TagRepository } from "../../domain/repositories/tag.repository";
export class TagsService {
  private TagsRepository: TagRepository;
  private getTagsCase: GetTagsCase;
  private postTagCase: PostTagCase;
  private putTagCase: PutTagCase;
  private deleteTagCase: DeleteTagCase;
  constructor(repository: TagRepository) {
    this.TagsRepository = repository;
    this.getTagsCase = new GetTagsCase(this.TagsRepository);
    this.postTagCase = new PostTagCase(this.TagsRepository);
    this.putTagCase = new PutTagCase(this.TagsRepository);
    this.deleteTagCase = new DeleteTagCase(this.TagsRepository);
  }

  async getTags(id: number): Promise<TagModel[]> {
    const result = await this.getTagsCase.execute(id);
    return result;
  }

  async postTag(data: TagModel): Promise<TagModel> {
    const result = await this.postTagCase.execute(data);
    return result;
  }

  async putTag(data: TagModel): Promise<TagModel> {
    const result = await this.putTagCase.execute(data);
    return result;
  }

  async deleteTag(data: number): Promise<void> {
    const result = await this.deleteTagCase.execute(data);
    return result;
  }
}
