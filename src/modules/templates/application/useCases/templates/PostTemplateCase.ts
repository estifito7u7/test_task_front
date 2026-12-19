import type { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import type { TemplateInput } from "@/modules/templates/domain/models/TemplateInput";
import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class PostTemplateCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(data: TemplateInput): Promise<TemplateModel> {
    return this.templateRepository.postTemplate(data);
  }
}
