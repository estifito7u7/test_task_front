import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostActivateUserCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(code:string , email:string): Promise<AxiosResponse> {
        return await this.authentificationRepository.postActivateUser(code , email);
    }
}