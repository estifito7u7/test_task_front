import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class PostRatingChangeCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(rating: number, template: number): Promise<void> {
    return this.templateRepository.postRatingChange(rating, template);
  }
}
