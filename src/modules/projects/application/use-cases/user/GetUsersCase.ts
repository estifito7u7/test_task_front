import { ProjectRepository } from "@/modules/projects/domain/repositories/project.repository";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { UsersRepository } from "@/modules/projects/domain/repositories/users.repository";


export class GetUsersCase {
    constructor(private readonly usersRepository: UsersRepository) {}

    async execute(): Promise<UserModel[]> {
        return await this.usersRepository.getUsers();
    }
}