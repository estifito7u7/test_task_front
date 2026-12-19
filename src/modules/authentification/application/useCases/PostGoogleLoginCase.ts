import type { AuthSession } from "../../domain/models/AuthModel";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostGoogleLoginCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(token: string): Promise<AuthSession> {
    return await this.authentificationRepository.postGoogleLogin(token);
  }
}
