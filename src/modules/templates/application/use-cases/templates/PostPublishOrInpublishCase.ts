
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";
import { AxiosResponse } from "axios";



export class PostPublishOrInpublishCase {
	constructor(private readonly templateRepository: TemplateRepository) {}

	async execute(id:number , published:boolean): Promise<AxiosResponse> {
		return await this.templateRepository.postPublishOrInpublish(id, published);
	}
}