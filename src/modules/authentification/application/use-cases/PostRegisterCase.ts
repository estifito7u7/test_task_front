import { AxiosResponse } from "axios";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostRegisterCase {
	constructor(private readonly authentificationRepository: AuthentificationRepository) {}

	async execute(data: FormData): Promise<AxiosResponse> {
		return await this.authentificationRepository.postRegister(data);
	}
}