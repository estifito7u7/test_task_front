import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostPasswordResetCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(email: string): Promise<void> {
    return await this.authentificationRepository.postPasswordReset(email);
  }
}
