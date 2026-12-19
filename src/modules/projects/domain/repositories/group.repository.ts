import { GroupModel, JoinGroupResult } from "../models/GroupModel";
import { GroupSuggestedUserModel } from "../models/GroupSuggestedUserModel";

export interface GroupRepository {
  getGroups(): Promise<GroupModel[]>;
  getGroupsSuggestedUsers(): Promise<GroupSuggestedUserModel[]>;
  getGroup(id: number): Promise<GroupModel>;
  postGroup(group: GroupModel): Promise<GroupModel>;
  postGroupJoinByCode(code: string): Promise<JoinGroupResult>;
  inviteGroupMember(id: number, user_id: number): Promise<void>;
  putGroup(id: number, name: string): Promise<void>;
  deleteGroup(id: number): Promise<void>;
  deleteGroupMember(id: number, member_id: number): Promise<void>;
}
