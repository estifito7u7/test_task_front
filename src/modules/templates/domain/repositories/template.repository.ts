import { AxiosResponse } from "axios";
import { TemplateModel, TemplateRatingModel } from "../models/TemplateModel";


export interface TemplateRepository {
	getTemplates(id:number , pages:number , per_pages:number ,search:string): Promise<TemplateModel[]>;
	getTemplatesPublished(pages:number , per_pages:number , search:string): Promise<TemplateModel[]>;
	getTemplate(id:string): Promise<TemplateModel>;
	postTemplate(data: FormData): Promise<TemplateModel>;
	postPublishOrInpublish(id:number,publish: boolean): Promise<AxiosResponse>;
	postRatingPublishTemplate(template_id: number, rating: number): Promise<TemplateRatingModel>;
	postImportPublishTemplate(template_id: number): Promise<AxiosResponse>;
	putTemplate(id:number , data: FormData): Promise<TemplateModel>;
	deleteTemplate(data: number): Promise<AxiosResponse>;
	postRatingChange(rating:number , template:number): Promise<AxiosResponse>;
	postImport( id:number): Promise<AxiosResponse>;
}
