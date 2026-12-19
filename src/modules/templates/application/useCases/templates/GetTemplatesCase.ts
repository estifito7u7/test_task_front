import type { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class GetTemplatesCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(
    id: number,
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    return this.templateRepository.getTemplates(id, pages, per_pages, search);
  }
}
