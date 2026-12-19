import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";

export class GetCsrfTokenCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(): Promise<string> {
    return await this.authentificationRepository.getCsrfToken();
  }
}
