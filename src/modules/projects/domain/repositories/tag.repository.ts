import { AxiosResponse } from "axios";
import { TagModel } from "../models/TagModel";


export interface TagRepository {
	getTags(id:number): Promise<TagModel[]>;
	postTag(data: TagModel): Promise<TagModel>;
	putTag(data: TagModel): Promise<TagModel>;
	deleteTag(data: number): Promise<AxiosResponse>;
}
