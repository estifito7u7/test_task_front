import { UserModel } from "./UserModel";

export type AuthState  = {
    access: string | null;
    refresh: string | null;
    user: UserModel | null;
  }