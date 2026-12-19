import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import type { RegisterInput } from "../../domain/models/AuthInputs";

export class PostRegisterCase {
  constructor(
    private readonly authentificationRepository: AuthentificationRepository,
  ) {}

  async execute(data: RegisterInput): Promise<void> {
    return await this.authentificationRepository.postRegister(data);
  }
}
