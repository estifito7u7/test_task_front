// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { LoginModel } from "../../domain/models/LoginModel";
import axios from "axios";
import { UserModel } from "../../domain/models/UserModel";
import type { AuthSession } from "../../domain/models/AuthModel";
import type {
  RegisterInput,
  UpdateProfileInput,
} from "../../domain/models/AuthInputs";

export class AuthentificationHttpRepository
  implements AuthentificationRepository
{
  constructor(private readonly httpClient = HttpClient) {}
  private readonly loginpath = "auth/login/";

  private readonly registerpath = "auth/register/";
  private readonly userpath = "auth/me/";
  private readonly activatepath = "auth/activate/";
  private readonly resendcodepath = "auth/resend-activation/";
  private readonly googleLoginpath = "auth/google-login/";
  private readonly passwordResetpath = "auth/password-reset/";
  private readonly crsfTokenurl = "auth/csrf/";
  async postLogin(data: LoginModel): Promise<AuthSession> {
    const response = await this.httpClient.sessionPost<AuthSession>(
      this.loginpath,
      data,
    );
    return response.data;
  }

  async postTokenRefresh(): Promise<string> {
    return this.httpClient.refreshAccess();
  }
  async getCsrfToken(): Promise<string> {
    const response = await this.httpClient.get<{ csrfToken: string }>(
      this.crsfTokenurl,
    );
    return response.data.csrfToken;
  }
  async postRegister(data: RegisterInput): Promise<void> {
    const form = new FormData();
    form.append("first_name", data.first_name);
    form.append("last_name", data.last_name);
    form.append("email", data.email);
    form.append("password", data.password);
    form.append("re_password", data.re_password);
    if (data.photo)
      form.append(
        "photo",
        data.photo,
        data.photo instanceof File ? data.photo.name : "photo",
      );
    await this.httpClient.post(this.registerpath, form);
  }
  async postActivateUser(code: string, email: string): Promise<void> {
    await this.httpClient.post(this.activatepath, { code, email });
  }
  async postResendCode(email: string): Promise<void> {
    await this.httpClient.post(this.resendcodepath, { email });
  }
  async postGoogleLogin(token: string): Promise<AuthSession> {
    const response = await this.httpClient.sessionPost<AuthSession>(
      this.googleLoginpath,
      { token },
    );
    return response.data;
  }
  async postLogout(): Promise<void> {
    await this.httpClient.logout();
  }
  async postPasswordReset(email: string): Promise<void> {
    await this.httpClient.post(this.passwordResetpath, { email });
  }
  async postPasswordResetConfirm(
    url: string,
    token: string,
    id: string,
    password: string,
  ): Promise<void> {
    const url_path = new URL(
      `/auth/password-reset-confirm/${id}/${token}/`,
      url,
    ).toString();
    await axios.post(
      url_path,
      { new_password: password },
      { headers: { "Content-Type": "application/json" } },
    );
  }
  async getUser(): Promise<UserModel> {
    const response = await this.httpClient.get<UserModel>(this.userpath);
    return response.data;
  }

  async patchUser(data: UpdateProfileInput): Promise<UserModel> {
    const form = new FormData();
    form.append("first_name", data.first_name);
    form.append("last_name", data.last_name);
    if (data.photo)
      form.append(
        "photo",
        data.photo,
        data.photo instanceof File ? data.photo.name : "photo",
      );
    const response = await this.httpClient.patch<UserModel>(
      this.userpath,
      form,
    );
    return response.data;
  }
}
