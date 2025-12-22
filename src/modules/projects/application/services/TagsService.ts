
import { AxiosResponse } from "axios";
import { TagModel } from "../../domain/models/TagModel";
import { GetTagsCase } from "../use-cases/tags/GetTagsCase";
import { PostTagCase } from "../use-cases/tags/PostTagCase";
import { PutTagCase } from "../use-cases/tags/PutTagCase";
import { DeleteTagCase } from "../use-cases/tags/DeleteTagCase";
import { TagsHttpRepository } from "../../infrastructure/http/TagHttpRepository";
class TagsService {
    private TagsRepository: TagsHttpRepository;
    private getTagsCase: GetTagsCase;
    private postTagCase: PostTagCase;
    private putTagCase: PutTagCase;
    private deleteTagCase: DeleteTagCase;
    constructor() {
        this.TagsRepository = new TagsHttpRepository();
        this.getTagsCase = new GetTagsCase(this.TagsRepository);
        this.postTagCase = new PostTagCase(this.TagsRepository);
        this.putTagCase = new PutTagCase(this.TagsRepository);
        this.deleteTagCase = new DeleteTagCase(this.TagsRepository);
    }

    async getTags(id:number): Promise<TagModel[]> {
        const result = await this.getTagsCase.execute(id);
        return result;
    }

    async postTag(data:TagModel): Promise<TagModel> {
        const result = await this.postTagCase.execute(data);
        return result;
    }

    async putTag(data:TagModel): Promise<TagModel> {
        const result = await this.putTagCase.execute(data);
        return result;
    }

    async deleteTag(data:number): Promise<AxiosResponse> {
        const result = await this.deleteTagCase.execute(data);
        return result;
    }
    
}

const tagsService = new TagsService();
export default tagsService;
