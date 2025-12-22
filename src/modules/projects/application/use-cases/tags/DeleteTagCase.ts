
import { TagRepository } from "@/modules/projects/domain/repositories/tag.repository";
import { AxiosResponse } from "axios";


export class DeleteTagCase {
	constructor(private readonly tagRepository: TagRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.tagRepository.deleteTag(data);
	}
}