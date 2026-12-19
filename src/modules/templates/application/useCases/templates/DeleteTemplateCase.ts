import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class DeleteTemplateCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(data: number): Promise<void> {
    return this.templateRepository.deleteTemplate(data);
  }
}
