import { UserModel } from "./UserModel";

export type AuthState  = {
    access: string | null;
    user: UserModel | null;
    isAuthChecked: boolean;
  }
