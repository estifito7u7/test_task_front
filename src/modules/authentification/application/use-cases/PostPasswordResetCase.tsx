import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostPasswordResetCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(email:string): Promise<AxiosResponse> {
        return await this.authentificationRepository.postPasswordReset(email);
    }
}