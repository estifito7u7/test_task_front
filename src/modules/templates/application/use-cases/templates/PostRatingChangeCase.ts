
import { TemplateRepository } from "@/modules/templates/domain/repositories/template.repository";
import { AxiosResponse } from "axios";



export class PostRatingChangeCase {
    constructor(private readonly templateRepository: TemplateRepository) {}

    async execute( rating:number , template:number ): Promise<AxiosResponse> {
        return await this.templateRepository.postRatingChange( rating ,template);
    }
}