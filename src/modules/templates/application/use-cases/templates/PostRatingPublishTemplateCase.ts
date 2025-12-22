
import {  TemplateRatingModel } from "@/modules/templates/domain/models/TemplateModel";
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";



export class PostRatingPublishTemplateCase {
	constructor(private readonly templateRepository: TemplateRepository) {}

	async execute(template_id: number, rating: number): Promise<TemplateRatingModel> {
		return await this.templateRepository.postRatingPublishTemplate(template_id, rating);
	}
}