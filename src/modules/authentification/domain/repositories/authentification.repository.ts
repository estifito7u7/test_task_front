import { LoginModel } from "../models/LoginModel";
import { UserModel } from "../models/UserModel";
import type { AuthSession } from "../models/AuthModel";
import type { RegisterInput, UpdateProfileInput } from "../models/AuthInputs";

export interface AuthentificationRepository {
  postLogin(data: LoginModel): Promise<AuthSession>;
  postTokenRefresh(): Promise<string>;
  getCsrfToken(): Promise<string>;
  postRegister(data: RegisterInput): Promise<void>;
  postActivateUser(code: string, email: string): Promise<void>;
  postResendCode(email: string): Promise<void>;
  postGoogleLogin(token: string): Promise<AuthSession>;
  postLogout(): Promise<void>;
  getUser(): Promise<UserModel>;
  patchUser(data: UpdateProfileInput): Promise<UserModel>;
  postPasswordReset(email: string): Promise<void>;
  postPasswordResetConfirm(
    url: string,
    token: string,
    id: string,
    password: string,
  ): Promise<void>;
}
