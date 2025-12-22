
import { AxiosResponse } from "axios";
import { TemplateModel, TemplateRatingModel } from "../../domain/models/TemplateModel";
import { TemplatesHttpRepository } from "../../infrastructure/http/TemplateHttpRepository";
import { GetTemplatesCase } from "../use-cases/templates/GetTemplatesCase";
import { PostTemplateCase } from "../use-cases/templates/PostTemplateCase";
import { PutTemplateCase } from "../use-cases/templates/PutTemplateCase";
import { DeleteTemplateCase } from "../use-cases/templates/DeleteTemplateCase";
import { GetTemplateCase } from "../use-cases/templates/GetTemplateCase";
import { GetTemplatesPublishedCase } from "../use-cases/templates/GetTemplatesPublishedCase";
import { PostPublishOrInpublishCase } from "../use-cases/templates/PostPublishOrInpublishCase";
import { PostRatingPublishTemplateCase } from "../use-cases/templates/PostRatingPublishTemplateCase";
import { PostImportPublishTemplateCase } from "../use-cases/templates/PostImportPublishTemplateCase";
import { PostRatingChangeCase } from "../use-cases/templates/PostRatingChangeCase";
import { PostImportCase } from "../use-cases/templates/PostImportCase";

class TemplatesService {
    private templatesHttpRepository: TemplatesHttpRepository;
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

    constructor() {
        this.templatesHttpRepository = new TemplatesHttpRepository();
        this.getTemplatesCase = new GetTemplatesCase(this.templatesHttpRepository);
        this.getTemplateCase = new GetTemplateCase(this.templatesHttpRepository);
        this.getTemplatesPublishedCase = new GetTemplatesPublishedCase(this.templatesHttpRepository);
        this.posTemplateCase = new PostTemplateCase(this.templatesHttpRepository);
        this.postPublishOrInpublishCase = new PostPublishOrInpublishCase(this.templatesHttpRepository);
        this.postRatingPublishTemplateCase = new PostRatingPublishTemplateCase(this.templatesHttpRepository);
        this.postImportPublishTemplateCase = new PostImportPublishTemplateCase(this.templatesHttpRepository);
        this.putTemplateCase = new PutTemplateCase(this.templatesHttpRepository);
        this.postRatingChangeCase = new PostRatingChangeCase(this.templatesHttpRepository);
        this.postImportCase = new PostImportCase(this.templatesHttpRepository);
        this.deleteTemplateCase = new DeleteTemplateCase(this.templatesHttpRepository);
    }

    async getTemplates(id: number, pages: number, per_pages: number, search: string): Promise<TemplateModel[]> {
        const result = await this.getTemplatesCase.execute(id, pages, per_pages, search);
        return result;
    }
    async getTemplatesPublished(pages: number, per_pages: number, search: string): Promise<TemplateModel[]> {
        const result = await this.getTemplatesPublishedCase.execute(pages, per_pages, search);
        return result;
    }

    async getTemplate(id: string): Promise<TemplateModel> {
        const result = await this.getTemplateCase.execute(id);
        return result;
    }

    async postPublishOrInpublish(id: number, publish: boolean): Promise<AxiosResponse> {
        const result = await this.postPublishOrInpublishCase.execute(id, publish);
        return result;
    }

    async postRatingPublishTemplate(template_id: number, rating: number): Promise<TemplateRatingModel> {
        const result = await this.postRatingPublishTemplateCase.execute(template_id, rating);
        return result;
    }

    async postImportPublishTemplate(template_id: number): Promise<AxiosResponse> {
        const result = await this.postImportPublishTemplateCase.execute(template_id);
        return result;
    }


    async postTemplate(data: FormData): Promise<TemplateModel> {
        const result = await this.posTemplateCase.execute(data);
        return result;
    }

    async putTemplate(id: number, data: FormData): Promise<TemplateModel> {
        const result = await this.putTemplateCase.execute(id, data);
        return result;
    }
    async deleteTemplate(data: number): Promise<AxiosResponse> {
        const result = await this.deleteTemplateCase.execute(data);
        return result;
    }


    async postRatingChange(rating: number, template: number): Promise<AxiosResponse> {
        const result = await this.postRatingChangeCase.execute(rating, template);
        return result;
    }
    async postImport(id: number): Promise<AxiosResponse> {
        const result = await this.postImportCase.execute(id);
        return result;
    }

}

const templatesService = new TemplatesService();
export default templatesService;
