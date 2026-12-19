import type {
  TemplateModel,
  TemplateRatingModel,
} from "../../domain/models/TemplateModel";
import type { TemplateRepository } from "../../domain/repositories/template.repository";
import type { TemplateInput } from "../../domain/models/TemplateInput";
import { DeleteTemplateCase } from "../useCases/templates/DeleteTemplateCase";
import { GetTemplateCase } from "../useCases/templates/GetTemplateCase";
import { GetTemplatesCase } from "../useCases/templates/GetTemplatesCase";
import { GetTemplatesPublishedCase } from "../useCases/templates/GetTemplatesPublishedCase";
import { PostImportCase } from "../useCases/templates/PostImportCase";
import { PostImportPublishTemplateCase } from "../useCases/templates/PostImportPublishTemplateCase";
import { PostPublishOrInpublishCase } from "../useCases/templates/PostPublishOrInpublishCase";
import { PostRatingChangeCase } from "../useCases/templates/PostRatingChangeCase";
import { PostRatingPublishTemplateCase } from "../useCases/templates/PostRatingPublishTemplateCase";
import { PostTemplateCase } from "../useCases/templates/PostTemplateCase";
import { PutTemplateCase } from "../useCases/templates/PutTemplateCase";

export class TemplatesService {
  private templatesHttpRepository: TemplateRepository;
  private getTemplatesCase: GetTemplatesCase;
  private getTemplatesPublishedCase: GetTemplatesPublishedCase;
  private getTemplateCase: GetTemplateCase;
  private posTemplateCase: PostTemplateCase;
  private postPublishOrInpublishCase: PostPublishOrInpublishCase;
  private postRatingPublishTemplateCase: PostRatingPublishTemplateCase;
  private postImportPublishTemplateCase: PostImportPublishTemplateCase;
  private putTemplateCase: PutTemplateCase;
  private postRatingChangeCase: PostRatingChangeCase;
  private postImportCase: PostImportCase;
  private deleteTemplateCase: DeleteTemplateCase;

  constructor(repository: TemplateRepository) {
    this.templatesHttpRepository = repository;
    this.getTemplatesCase = new GetTemplatesCase(this.templatesHttpRepository);
    this.getTemplateCase = new GetTemplateCase(this.templatesHttpRepository);
    this.getTemplatesPublishedCase = new GetTemplatesPublishedCase(
      this.templatesHttpRepository,
    );
    this.posTemplateCase = new PostTemplateCase(this.templatesHttpRepository);
    this.postPublishOrInpublishCase = new PostPublishOrInpublishCase(
      this.templatesHttpRepository,
    );
    this.postRatingPublishTemplateCase = new PostRatingPublishTemplateCase(
      this.templatesHttpRepository,
    );
    this.postImportPublishTemplateCase = new PostImportPublishTemplateCase(
      this.templatesHttpRepository,
    );
    this.putTemplateCase = new PutTemplateCase(this.templatesHttpRepository);
    this.postRatingChangeCase = new PostRatingChangeCase(
      this.templatesHttpRepository,
    );
    this.postImportCase = new PostImportCase(this.templatesHttpRepository);
    this.deleteTemplateCase = new DeleteTemplateCase(
      this.templatesHttpRepository,
    );
  }

  async getTemplates(
    id: number,
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    const result = await this.getTemplatesCase.execute(
      id,
      pages,
      per_pages,
      search,
    );
    return result;
  }
  async getTemplatesPublished(
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    const result = await this.getTemplatesPublishedCase.execute(
      pages,
      per_pages,
      search,
    );
    return result;
  }

  async getTemplate(id: string): Promise<TemplateModel> {
    const result = await this.getTemplateCase.execute(id);
    return result;
  }

  async postPublishOrInpublish(id: number, publish: boolean): Promise<void> {
    const result = await this.postPublishOrInpublishCase.execute(id, publish);
    return result;
  }

  async postRatingPublishTemplate(
    template_id: number,
    rating: number,
  ): Promise<TemplateRatingModel> {
    const result = await this.postRatingPublishTemplateCase.execute(
      template_id,
      rating,
    );
    return result;
  }

  async postImportPublishTemplate(template_id: number): Promise<void> {
    const result =
      await this.postImportPublishTemplateCase.execute(template_id);
    return result;
  }

  async postTemplate(data: TemplateInput): Promise<TemplateModel> {
    const result = await this.posTemplateCase.execute(data);
    return result;
  }

  async putTemplate(id: number, data: TemplateInput): Promise<TemplateModel> {
    const result = await this.putTemplateCase.execute(id, data);
    return result;
  }
  async deleteTemplate(data: number): Promise<void> {
    const result = await this.deleteTemplateCase.execute(data);
    return result;
  }

  async postRatingChange(rating: number, template: number): Promise<void> {
    const result = await this.postRatingChangeCase.execute(rating, template);
    return result;
  }
  async postImport(id: number): Promise<void> {
    const result = await this.postImportCase.execute(id);
    return result;
  }
}
