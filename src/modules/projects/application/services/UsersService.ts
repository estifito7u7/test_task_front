import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { GetUsersCase } from "../useCases/users/GetUsersCase";
import type { UsersRepository } from "../../domain/repositories/users.repository";

export class UsersService {
  private usersHttpRepository: UsersRepository;
  private getUsersCase: GetUsersCase;
  constructor(repository: UsersRepository) {
    this.usersHttpRepository = repository;
    this.getUsersCase = new GetUsersCase(this.usersHttpRepository);
  }

  async getUsers(): Promise<UserModel[]> {
    const result = await this.getUsersCase.execute();
    return result;
  }
}
