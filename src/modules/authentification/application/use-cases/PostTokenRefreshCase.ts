import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostTokenRefreshCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(): Promise<AxiosResponse> {
        return await this.authentificationRepository.postTokenRefresh( );
    }
}