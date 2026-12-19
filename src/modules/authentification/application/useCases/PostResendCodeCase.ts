import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostResendCodeCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(email: string): Promise<void> {
    return await this.authentificationRepository.postResendCode(email);
  }
}
