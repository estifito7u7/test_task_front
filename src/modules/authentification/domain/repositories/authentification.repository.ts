import { AxiosResponse } from "axios";
import { LoginModel } from "../models/LoginModel";
import { UserModel } from "../models/UserModel";


export interface AuthentificationRepository {
	postLogin(data: LoginModel): Promise<AxiosResponse>;
	postTokenRefresh(): Promise<AxiosResponse>;
	getCsrfToken(): Promise<AxiosResponse>;
	postRegister(data: FormData): Promise<AxiosResponse>;
	postActivateUser(code:string , email:string): Promise<AxiosResponse>;
	postResendCode(email:string): Promise<AxiosResponse>;
	postGoogleLogin(token:string): Promise<AxiosResponse>;
	postLogout(): Promise<AxiosResponse>;
	getUser(): Promise<UserModel>;
	patchUser(data: FormData): Promise<UserModel>;
	postPasswordReset(email:string): Promise<AxiosResponse>;
	postPasswordResetConfirm(url:string,token:string ,id:string, password:string): Promise<AxiosResponse>;
}
