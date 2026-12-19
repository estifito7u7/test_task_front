import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class PostImportCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(id: number): Promise<void> {
    return this.templateRepository.postImport(id);
  }
}
