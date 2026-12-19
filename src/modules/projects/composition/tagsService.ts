import { TagsService } from "../application/services/TagsService";
import { TagsHttpRepository } from "../infrastructure/http/TagHttpRepository";

const tagsService = new TagsService(new TagsHttpRepository());

export default tagsService;
