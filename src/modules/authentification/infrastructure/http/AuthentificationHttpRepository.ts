// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { LoginModel } from "../../domain/models/LoginModel";
import axios, { AxiosResponse } from "axios";
import { RegisterModel } from "../../domain/models/RegisterModel";
import { UserModel } from "../../domain/models/UserModel";

export class AuthentificationHttpRepository implements AuthentificationRepository {
	constructor(private readonly httpClient = HttpClient) { }
	private readonly loginpath = "auth/login/";
		private readonly TokenRefresh = "auth/refresh/";
	
	private readonly registerpath = "auth/register/";
	private readonly userpath = "auth/me/";
	private readonly activatepath = "auth/activate/";
	private readonly resendcodepath = "auth/resend-activation/";
	private readonly googleLoginpath = "auth/google-login/";
	private readonly logoutpath = "auth/logout/";
	private readonly passwordResetpath = "auth/password-reset/";
	private readonly crsfTokenurl = "auth/csrf/";
	async postLogin(data: LoginModel): Promise<AxiosResponse> {
		const response = await this.httpClient.post<LoginModel>(this.loginpath, data);

		return response;
	}

		async postTokenRefresh(): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.TokenRefresh);

		return response;
	}
		async getCsrfToken(): Promise<AxiosResponse> {
		const response = await this.httpClient.get<AxiosResponse>(this.crsfTokenurl);

		return response;
	}
	async postRegister(data: FormData): Promise<AxiosResponse> {
		const response = await this.httpClient.post<RegisterModel>(this.registerpath, data);
		return response;
	}
	async postActivateUser(code: string, email: string): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.activatepath, { code, email });
		return response;
	}
	async postResendCode(email: string): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.resendcodepath, { email: email });
		return response;
	}
	async postGoogleLogin(token: string): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.googleLoginpath, { token: token });
		return response;
	}
	async postLogout(): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.logoutpath , {} ,{ withCredentials: true });
		return response;
	}
	async postPasswordReset(email: string): Promise<AxiosResponse> {
		const response = await this.httpClient.post<AxiosResponse>(this.passwordResetpath, { email: email });
		return response;
	}
	async postPasswordResetConfirm(url: string, token: string, id: string ,password: string): Promise<AxiosResponse> {
		const url_path = `${url}api/password-reset-confirm/${id}/${token}/`
		const response = await axios.post<AxiosResponse>(url_path, { new_password: password }, { headers: { "Content-Type": "application/json" } });
		return response;
	}
async getUser(): Promise<UserModel> {
  const response = await this.httpClient.get<UserModel>(this.userpath);
  return response.data;
}

async patchUser(data: FormData): Promise<UserModel> {
  const response = await this.httpClient.patch<UserModel>(this.userpath, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}


}
