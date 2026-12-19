import HttpClient from "@/core/api/Http";
import type { AxiosResponse } from "axios";
import type { TemplateInput } from "../../domain/models/TemplateInput";
import type { TemplateRepository } from "../../domain/repositories/template.repository";
import type {
  TemplateModel,
  TemplateRatingModel,
} from "../../domain/models/TemplateModel";

export class TemplatesHttpRepository implements TemplateRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/templates/";
  private readonly basetemplatesratingpath = "api/template-ratings/";
  async getTemplates(
    id: number,
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    const response: AxiosResponse<TemplateModel[]> = await this.httpClient.get(
      id ? `${this.basepath}?user_id=${id}` : this.basepath,
      { params: { page: pages, perPage: per_pages, search: search } },
    );
    return response.data;
  }

  async getTemplatesPublished(
    pages: number,
    per_pages: number,
    search: string,
  ): Promise<TemplateModel[]> {
    const url = `${this.basepath}?published=true`;
    const response: AxiosResponse<TemplateModel[]> = await this.httpClient.get(
      url,
      { params: { page: pages, perPage: per_pages, search: search } },
    );
    return response.data;
  }
  async getTemplate(id: string): Promise<TemplateModel> {
    const url = `${this.basepath}${id}/`;
    const response = await this.httpClient.get<TemplateModel>(url);
    return response.data;
  }
  async postTemplate(data: TemplateInput): Promise<TemplateModel> {
    const response = await this.httpClient.post<TemplateModel>(
      this.basepath,
      this.toFormData(data),
    );
    return response.data;
  }
  async postPublishOrInpublish(id: number, publish: boolean): Promise<void> {
    await this.httpClient.post<void>(
      publish
        ? `${this.basepath}${id}/publish/`
        : `${this.basepath}${id}/publish/`,
      {},
    );
  }
  async postRatingPublishTemplate(
    template_id: number,
    rating: number,
  ): Promise<TemplateRatingModel> {
    const response = await this.httpClient.post<TemplateRatingModel>(
      this.basetemplatesratingpath,
      { template_id, rating },
    );
    return response.data;
  }

  async postImportPublishTemplate(template_id: number): Promise<void> {
    const url = `${this.basepath}${template_id}/import_template/`;
    await this.httpClient.post<void>(url, {});
  }

  async putTemplate(id: number, data: TemplateInput): Promise<TemplateModel> {
    const url = `${this.basepath}${id}/`;
    const response = await this.httpClient.put<TemplateModel>(
      url,
      this.toFormData(data),
    );
    return response.data;
  }

  private toFormData(data: TemplateInput): FormData {
    const form = new FormData();
    form.append("name", data.name.trim());
    form.append("description", data.description.trim());
    if (data.image)
      form.append(
        "image",
        data.image,
        data.image instanceof File ? data.image.name : "image",
      );
    data.columns.forEach((column, index) =>
      form.append(`columns[${index}]`, column.trim()),
    );
    return form;
  }

  async deleteTemplate(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }

  async postRatingChange(rating: number, template: number): Promise<void> {
    const url = `api/template-ratings/`;
    await this.httpClient.post<void>(url, {
      rating,
      template,
    });
  }

  async postImport(id: number): Promise<void> {
    const url = `${this.basepath}${id}/import_template/`;
    await this.httpClient.post<void>(url, id);
  }
}
