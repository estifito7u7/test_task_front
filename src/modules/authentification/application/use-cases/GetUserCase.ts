
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { UserModel } from "../../domain/models/UserModel";


export class GetUserCase {
    constructor(private readonly authentificationRepository: AuthentificationRepository) {}

    async execute(): Promise<UserModel> {
        return await this.authentificationRepository.getUser();
    }
}