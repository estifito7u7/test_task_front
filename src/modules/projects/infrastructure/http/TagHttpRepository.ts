// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { TagRepository } from "../../domain/repositories/tag.repository";
import { TagModel } from "../../domain/models/TagModel";

export class TagsHttpRepository implements TagRepository {
	constructor(private readonly httpClient = HttpClient) {}
	private readonly basepath = "api/tags/";

	async getTags(id?:number): Promise<TagModel[]> {
	const response: AxiosResponse<TagModel[]> = await this.httpClient.get( id ? `${this.basepath}?project=${id}` : this.basepath);
		return response.data;
	}
	async postTag(data: TagModel): Promise<TagModel> {
		const response = await this.httpClient.post<TagModel>(this.basepath, data);
		return response.data;
	}
	async putTag(data: TagModel): Promise<TagModel> {
		const url = `${this.basepath}${data.id}/`;
		const response = await this.httpClient.put<TagModel>(url, data);
		return response.data;
	}
	async deleteTag(data: number): Promise<AxiosResponse> {
		const url = `${this.basepath}${data}/`;
		const response = await this.httpClient.delete<number>(url);
		return response;
	}
	
}
