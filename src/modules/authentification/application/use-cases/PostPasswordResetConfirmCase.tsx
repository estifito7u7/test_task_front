import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostPasswordResetConfirmCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(url:string,token:string , id:string,  password:string): Promise<AxiosResponse> {
        return await this.authentificationRepository.postPasswordResetConfirm(url,token, id,password);
    }
}