import type {
  TemplateModel,
  TemplateRatingModel,
} from "../models/TemplateModel";
import type { TemplateInput } from "../models/TemplateInput";

export interface TemplateRepository {
  getTemplates(
    id: number,
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]>;
  getTemplatesPublished(
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]>;
  getTemplate(id: string): Promise<TemplateModel>;
  postTemplate(data: TemplateInput): Promise<TemplateModel>;
  postPublishOrInpublish(id: number, publish: boolean): Promise<void>;
  postRatingPublishTemplate(
    template_id: number,
    rating: number,
  ): Promise<TemplateRatingModel>;
  postImportPublishTemplate(template_id: number): Promise<void>;
  putTemplate(id: number, data: TemplateInput): Promise<TemplateModel>;
  deleteTemplate(data: number): Promise<void>;
  postRatingChange(rating: number, template: number): Promise<void>;
  postImport(id: number): Promise<void>;
}
