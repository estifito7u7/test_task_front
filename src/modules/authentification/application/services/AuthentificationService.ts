import { LoginModel } from "../../domain/models/LoginModel";
import { AxiosResponse } from "axios";
import { PostLoginCase } from "../use-cases/PostLoginCase";
import { AuthentificationHttpRepository } from "../../infrastructure/http/AuthentificationHttpRepository";
import { PostRegisterCase } from "../use-cases/PostRegisterCase";
import { GetUserCase } from "../use-cases/GetUserCase";
import { UserModel } from "../../domain/models/UserModel";
import { PostActivateUserCase } from "../use-cases/PostActivateUserCase";
import { PostResendCodeCase } from "../use-cases/PostResendCodeCase";
import { PostGoogleLoginCase } from "../use-cases/PostGoogleLoginCase";
import { PostLogoutCase } from "../use-cases/PostLogoutCase";
import { PostPasswordResetCase } from "../use-cases/PostPasswordResetCase";
import { PostPasswordResetConfirmCase } from "../use-cases/PostPasswordResetConfirmCase";
import { GetCsrfTokenCase } from "../use-cases/GetCsrfTokenCase";
import { PostTokenRefreshCase } from "../use-cases/PostTokenRefreshCase";
class AuthentificationService {
	private authentificationHttpRepository: AuthentificationHttpRepository;
	private postLoginCase: PostLoginCase;
	private postTokenRefreshCase: PostTokenRefreshCase;
	private getCsrfTokenCase: GetCsrfTokenCase;
	private postRegisterCase: PostRegisterCase;
	private getUserCase: GetUserCase;
	private postActivateUserCase: PostActivateUserCase;
	private postResendCodeCase: PostResendCodeCase;
	private postGoogleLoginCase: PostGoogleLoginCase;
	private postLogoutCase: PostLogoutCase;
	private postPasswordResetCase: PostPasswordResetCase;
	private postPasswordResetConfirmCase: PostPasswordResetConfirmCase;
	constructor() {
		this.authentificationHttpRepository = new AuthentificationHttpRepository();
		this.postLoginCase = new PostLoginCase(this.authentificationHttpRepository);
		this.postTokenRefreshCase = new PostTokenRefreshCase(this.authentificationHttpRepository);
		this.getCsrfTokenCase= new GetCsrfTokenCase(this.authentificationHttpRepository);
		this.postRegisterCase = new PostRegisterCase(this.authentificationHttpRepository);
		this.getUserCase = new GetUserCase(this.authentificationHttpRepository);
		this.postActivateUserCase = new PostActivateUserCase(this.authentificationHttpRepository);
		this.postResendCodeCase = new PostResendCodeCase(this.authentificationHttpRepository);
		this.postGoogleLoginCase = new PostGoogleLoginCase(this.authentificationHttpRepository);
		this.postLogoutCase = new PostLogoutCase(this.authentificationHttpRepository);
		this.postPasswordResetCase = new PostPasswordResetCase (this.authentificationHttpRepository);
		this.postPasswordResetConfirmCase = new PostPasswordResetConfirmCase (this.authentificationHttpRepository);
	}

	async getCsrfToken(): Promise<AxiosResponse> {
		const result = await this.getCsrfTokenCase.execute();
		return result;
	}

	async postLogin(data: LoginModel): Promise<AxiosResponse> {
		const result = await this.postLoginCase.execute(data);
		
		return result;
	}
	async postTokenRefresh(): Promise<AxiosResponse> {
		const result = await this.postTokenRefreshCase.execute();
		return result;
	}
	async postRegister(data: FormData): Promise<AxiosResponse> {
		const result = await this.postRegisterCase.execute(data);
		return result;
	}

	async getUser(): Promise<UserModel> {
		const result = await this.getUserCase.execute();
		return result;
	}
	async patchUser(data: FormData): Promise<UserModel> {
		const result = await this.authentificationHttpRepository.patchUser(data);
		return result;
	}
	async postActivateUser(code: string, email: string): Promise<AxiosResponse> {
		const result = await this.postActivateUserCase.execute(code, email);
		return result;
	}
	async postResendCode(email: string): Promise<AxiosResponse> {
		const result = await this.postResendCodeCase.execute(email);
		return result;
	}

	async postGoogleLogin(token: string): Promise<AxiosResponse> {
		const result = await this.postGoogleLoginCase.execute(token);
		return result;
	}
	async postLogout(): Promise<AxiosResponse> {
		const result = await this.postLogoutCase.execute();
		return result;
	}
	async postPasswordReset(email: string): Promise<AxiosResponse> {
		const result = await this.postPasswordResetCase.execute(email);
		return result;
	}
	async postPasswordResetConfirm(url:string,token:string , id:string, password:string): Promise<AxiosResponse> {
		const result = await this.postPasswordResetConfirmCase.execute(url , token ,id ,  password);
		return result;
	}




}

const authentificationService = new AuthentificationService();
export default authentificationService;
