import { UserModel } from "@/modules/authentification/domain/models/UserModel";

export type GroupModel = {
  id: number;
  name: string;
  code: string;
  members: UserModel[];
  member_ids?: number[];
  member_count: number;
  created_by: UserModel;
  created_at: string;
  updated_at: string;
  is_owner?: boolean;
};
export type JoinGroupResult = {
  message?: string;
  group?: GroupModel;
};
