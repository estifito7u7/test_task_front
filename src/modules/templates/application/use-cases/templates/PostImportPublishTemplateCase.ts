
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";
import { AxiosResponse } from "axios";



export class PostImportPublishTemplateCase {
	constructor(private readonly templateRepository: TemplateRepository) {}

	async execute(template_id: number): Promise<AxiosResponse> {
		return await this.templateRepository.postImportPublishTemplate(template_id);
	}
}