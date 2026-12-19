import type { AuthSession } from "../../domain/models/AuthModel";
import { LoginModel } from "../../domain/models/LoginModel";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostLoginCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(data: LoginModel): Promise<AuthSession> {
    return await this.authentificationRepository.postLogin(data);
  }
}
