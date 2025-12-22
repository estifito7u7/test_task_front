import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostGoogleLoginCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(token:string): Promise<AxiosResponse> {
        return await this.authentificationRepository.postGoogleLogin(token);
    }
}