import type { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";

export class PostPublishOrInpublishCase {
  constructor(private readonly templateRepository: TemplateRepository) {}

  async execute(id: number, published: boolean): Promise<void> {
    return this.templateRepository.postPublishOrInpublish(id, published);
  }
}
