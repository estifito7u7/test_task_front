import type { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class GetTemplatesPublishedCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    return this.templateRepository.getTemplatesPublished(
      pages,
      per_pages,
      search,
    );
  }
}
