// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { TemplateRepository } from "../../domain/repositories/template.repository";
import { TemplateModel, TemplateRatingModel } from "../../domain/models/TemplateModel";


export class TemplatesHttpRepository implements TemplateRepository {
	constructor(private readonly httpClient = HttpClient) { }
	private readonly basepath = "api/templates/";
	private readonly basetemplatesratingpath = "api/template-ratings/";
	async getTemplates(id: number, pages: number, per_pages: number, search: string): Promise<TemplateModel[]> {
		const response: AxiosResponse<TemplateModel[]> = await this.httpClient.get(id ? `${this.basepath}?user_id=${id}` : this.basepath, { params: { page: pages, perPage: per_pages, search: search } });
		return response.data;
	}

	async getTemplatesPublished(pages: number, per_pages: number, search: string): Promise<TemplateModel[]> {
		const url = `${this.basepath}?published=true`;
		const response: AxiosResponse<TemplateModel[]> = await this.httpClient.get(url, { params: { page: pages, perPage: per_pages, search: search } });
		return response.data;
	}
	async getTemplate(id: string): Promise<TemplateModel> {
		const url = `${this.basepath}${id}/`;
		const response = await this.httpClient.get<TemplateModel>(url);
		return response.data;
	}
	async postTemplate(data: FormData): Promise<TemplateModel> {
		const response = await this.httpClient.post<TemplateModel>(this.basepath, data);
		return response.data;
	}
	async postPublishOrInpublish(id: number, publish: boolean): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(publish ? `${this.basepath}${id}/publish/` : `${this.basepath}${id}/publish/`, {});
		return response;
	}
	async postRatingPublishTemplate(template_id: number, rating: number): Promise<TemplateRatingModel> {
		const response = await this.httpClient.post<TemplateRatingModel>(this.basetemplatesratingpath, { template_id, rating });
		return response.data;
	}

	async postImportPublishTemplate(template_id: number): Promise<AxiosResponse> {
		const url = `${this.basepath}${template_id}/import_template/`;
		const response = await this.httpClient.post<AxiosResponse>(url, {});
		return response.data;
	}


	async putTemplate(id: number, data: FormData): Promise<TemplateModel> {
		const url = `${this.basepath}${id}/`;
		const response = await this.httpClient.put<TemplateModel>(url, data);
		return response.data;
	}

	async deleteTemplate(data: number): Promise<AxiosResponse> {
		const url = `${this.basepath}${data}/`;
		const response = await this.httpClient.delete<number>(url);
		return response;
	}

	async postRatingChange(rating:number , template:number): Promise<AxiosResponse> {
		const url = `api/template-ratings/`;
		const response = await this.httpClient.post<AxiosResponse>(url, {rating , template});
		return response.data;
	}

	async postImport(id: number): Promise<AxiosResponse> {
		const url = `${this.basepath}${id}/import_template/`;
		const response = await this.httpClient.post<AxiosResponse>(url, id);
		return response.data;
	}
}
