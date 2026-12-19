import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class PostTokenRefreshCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(): Promise<string> {
    return await this.authentificationRepository.postTokenRefresh();
  }
}
