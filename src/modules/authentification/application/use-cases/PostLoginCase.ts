import { AxiosResponse } from "axios";
import { LoginModel } from "../../domain/models/LoginModel";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";


export class PostLoginCase {
	constructor(private readonly authentificationRepository: AuthentificationRepository) {}

	async execute(data: LoginModel): Promise<AxiosResponse> {
		return await this.authentificationRepository.postLogin(data);
	}
}