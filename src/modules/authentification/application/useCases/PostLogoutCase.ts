import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostLogoutCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(): Promise<void> {
    return await this.authentificationRepository.postLogout();
  }
}
