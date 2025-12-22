
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";
import { AxiosResponse } from "axios";



export class PostImportCase {
    constructor(private readonly templateRepository: TemplateRepository) {}

    async execute(id:number): Promise<AxiosResponse> {
        return await this.templateRepository.postImport(id);
    }
}