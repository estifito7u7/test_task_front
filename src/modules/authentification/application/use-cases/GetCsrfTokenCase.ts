
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { AxiosResponse } from "axios";


export class GetCsrfTokenCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(): Promise<AxiosResponse> {
        return await this.authentificationRepository.getCsrfToken();
    }
}