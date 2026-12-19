import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostActivateUserCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(code: string, email: string): Promise<void> {
    return await this.authentificationRepository.postActivateUser(code, email);
  }
}
