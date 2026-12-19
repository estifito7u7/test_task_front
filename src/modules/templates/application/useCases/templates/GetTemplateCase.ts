import type { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class GetTemplateCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(id: string): Promise<TemplateModel> {
    return this.templateRepository.getTemplate(id);
  }
}
