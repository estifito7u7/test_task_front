
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";
import { AxiosResponse } from "axios";


export class DeleteTemplateCase {
	constructor(private readonly templateRepository: TemplateRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.templateRepository.deleteTemplate(data);
	}
}