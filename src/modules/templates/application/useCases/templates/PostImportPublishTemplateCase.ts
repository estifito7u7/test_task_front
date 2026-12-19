import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class PostImportPublishTemplateCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(template_id: number): Promise<void> {
    return this.templateRepository.postImportPublishTemplate(template_id);
  }
}
