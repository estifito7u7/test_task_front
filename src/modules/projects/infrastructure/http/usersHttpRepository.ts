// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { UsersRepository } from "../../domain/repositories/users.repository";

export class UsersHttpRepository implements UsersRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "auth/users/";

  async getUsers(): Promise<UserModel[]> {
    const response: AxiosResponse<UserModel[]> = await this.httpClient.get(
      this.basepath,
    );
    return response.data;
  }
}
