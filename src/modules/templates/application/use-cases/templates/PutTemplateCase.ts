import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";




export class PutTemplateCase {
	constructor(private readonly templateRepository: TemplateRepository) { }

	async execute(id:number ,data: FormData): Promise<TemplateModel> {
		return await this.templateRepository.putTemplate(id ,data);
	}
}