
import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";



export class PostTemplateCase {
	constructor(private readonly templateRepository: TemplateRepository) {}

	async execute(data: FormData): Promise<TemplateModel> {
		return await this.templateRepository.postTemplate(data);
	}
}