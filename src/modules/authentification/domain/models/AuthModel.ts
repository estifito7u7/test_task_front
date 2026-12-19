import { UserModel } from "./UserModel";

export type AuthState = {
  sessionVersion: number;
  access: string | null;
  user: UserModel | null;
  isAuthChecked: boolean;
};

export type AuthSession = {
  access: string;
  user: UserModel;
};
