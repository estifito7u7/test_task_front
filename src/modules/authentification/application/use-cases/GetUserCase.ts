
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { UserModel } from "../../domain/models/UserModel";


export class GetUserCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(token:string): Promise<UserModel> {
        return await this.authentificationRepository.getUser(token);
    }
}