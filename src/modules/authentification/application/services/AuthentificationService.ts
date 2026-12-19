import { LoginModel } from "../../domain/models/LoginModel";
import type { AuthSession } from "../../domain/models/AuthModel";
import type {
  RegisterInput,
  UpdateProfileInput,
} from "../../domain/models/AuthInputs";
import { PostLoginCase } from "../useCases/PostLoginCase";
import type { AuthentificationRepository } from "../../domain/repositories/authentification.repository";
import { PostRegisterCase } from "../useCases/PostRegisterCase";
import { GetUserCase } from "../useCases/GetUserCase";
import { UserModel } from "../../domain/models/UserModel";
import { PostActivateUserCase } from "../useCases/PostActivateUserCase";
import { PostResendCodeCase } from "../useCases/PostResendCodeCase";
import { PostGoogleLoginCase } from "../useCases/PostGoogleLoginCase";
import { PostLogoutCase } from "../useCases/PostLogoutCase";
import { PostPasswordResetCase } from "../useCases/PostPasswordResetCase";
import { PostPasswordResetConfirmCase } from "../useCases/PostPasswordResetConfirmCase";
import { GetCsrfTokenCase } from "../useCases/GetCsrfTokenCase";
import { PostTokenRefreshCase } from "../useCases/PostTokenRefreshCase";
export class AuthentificationService {
  private authentificationHttpRepository: AuthentificationRepository;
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

  constructor(repository: AuthentificationRepository) {
    this.authentificationHttpRepository = repository;
    this.postLoginCase = new PostLoginCase(this.authentificationHttpRepository);
    this.postTokenRefreshCase = new PostTokenRefreshCase(
      this.authentificationHttpRepository,
    );
    this.getCsrfTokenCase = new GetCsrfTokenCase(
      this.authentificationHttpRepository,
    );
    this.postRegisterCase = new PostRegisterCase(
      this.authentificationHttpRepository,
    );
    this.getUserCase = new GetUserCase(this.authentificationHttpRepository);
    this.postActivateUserCase = new PostActivateUserCase(
      this.authentificationHttpRepository,
    );
    this.postResendCodeCase = new PostResendCodeCase(
      this.authentificationHttpRepository,
    );
    this.postGoogleLoginCase = new PostGoogleLoginCase(
      this.authentificationHttpRepository,
    );
    this.postLogoutCase = new PostLogoutCase(
      this.authentificationHttpRepository,
    );
    this.postPasswordResetCase = new PostPasswordResetCase(
      this.authentificationHttpRepository,
    );
    this.postPasswordResetConfirmCase = new PostPasswordResetConfirmCase(
      this.authentificationHttpRepository,
    );
  }

  async getCsrfToken(): Promise<string> {
    const result = await this.getCsrfTokenCase.execute();
    return result;
  }

  async postLogin(data: LoginModel): Promise<AuthSession> {
    const result = await this.postLoginCase.execute(data);

    return result;
  }
  async postTokenRefresh(): Promise<string> {
    const result = await this.postTokenRefreshCase.execute();
    return result;
  }
  async postRegister(data: RegisterInput): Promise<void> {
    const result = await this.postRegisterCase.execute(data);
    return result;
  }

  async getUser(): Promise<UserModel> {
    const result = await this.getUserCase.execute();
    return result;
  }
  async patchUser(data: UpdateProfileInput): Promise<UserModel> {
    const result = await this.authentificationHttpRepository.patchUser(data);
    return result;
  }
  async postActivateUser(code: string, email: string): Promise<void> {
    const result = await this.postActivateUserCase.execute(code, email);
    return result;
  }
  async postResendCode(email: string): Promise<void> {
    const result = await this.postResendCodeCase.execute(email);
    return result;
  }

  async postGoogleLogin(token: string): Promise<AuthSession> {
    const result = await this.postGoogleLoginCase.execute(token);
    return result;
  }
  async postLogout(): Promise<void> {
    const result = await this.postLogoutCase.execute();
    return result;
  }
  async postPasswordReset(email: string): Promise<void> {
    const result = await this.postPasswordResetCase.execute(email);
    return result;
  }
  async postPasswordResetConfirm(
    url: string,
    token: string,
    id: string,
    password: string,
  ): Promise<void> {
    const result = await this.postPasswordResetConfirmCase.execute(
      url,
      token,
      id,
      password,
    );
    return result;
  }
}
