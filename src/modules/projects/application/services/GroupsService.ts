import { GroupModel, JoinGroupResult } from "../../domain/models/GroupModel";
import { GroupSuggestedUserModel } from "../../domain/models/GroupSuggestedUserModel";
import type { GroupRepository } from "../../domain/repositories/group.repository";
import { GetGroupsCase } from "../useCases/groups/GetGroupsCase";
import { GetGroupsSuggestedUsersCase } from "../useCases/groups/GetGroupsSuggestedUsersCase";
import { GetGroupCase } from "../useCases/groups/GetGroupCase";
import { PostGroupCase } from "../useCases/groups/PostGroupCase";
import { PostGroupJoinByCodeCase } from "../useCases/groups/PostGroupJoinByCodeCase";
import { PutGroupCase } from "../useCases/groups/PutGroupCase";
import { DeleteGroupCase } from "../useCases/groups/DeleteGroupCase";
import { DeleteGroupMemberCase } from "../useCases/groups/DeleteGroupMemberCase";
import { InviteGroupMemberCase } from "../useCases/groups/InviteGroupMemberCase";
export class GroupsService {
  private groupsHttpRepository: GroupRepository;
  private getGroupsCase: GetGroupsCase;
  private getGroupsSuggestedUsersCase: GetGroupsSuggestedUsersCase;
  private getGroupCase: GetGroupCase;
  private postGroupCase: PostGroupCase;
  private postGroupJoinByCodeCase: PostGroupJoinByCodeCase;
  private inviteGroupMemberCase: InviteGroupMemberCase;
  private putGroupCase: PutGroupCase;
  private deleteGroupCase: DeleteGroupCase;
  private deleteGroupMemberCase: DeleteGroupMemberCase;
  constructor(repository: GroupRepository) {
    this.groupsHttpRepository = repository;
    this.getGroupsCase = new GetGroupsCase(this.groupsHttpRepository);
    this.getGroupsSuggestedUsersCase = new GetGroupsSuggestedUsersCase(
      this.groupsHttpRepository,
    );
    this.getGroupCase = new GetGroupCase(this.groupsHttpRepository);
    this.postGroupCase = new PostGroupCase(this.groupsHttpRepository);
    this.postGroupJoinByCodeCase = new PostGroupJoinByCodeCase(
      this.groupsHttpRepository,
    );
    this.inviteGroupMemberCase = new InviteGroupMemberCase(
      this.groupsHttpRepository,
    );
    this.putGroupCase = new PutGroupCase(this.groupsHttpRepository);
    this.deleteGroupCase = new DeleteGroupCase(this.groupsHttpRepository);
    this.deleteGroupMemberCase = new DeleteGroupMemberCase(
      this.groupsHttpRepository,
    );
  }

  async getGroups(): Promise<GroupModel[]> {
    const result = await this.getGroupsCase.execute();
    return result;
  }

  async getGroupsSuggestedUsers(): Promise<GroupSuggestedUserModel[]> {
    const result = await this.getGroupsSuggestedUsersCase.execute();
    return result;
  }

  async getGroup(id: number): Promise<GroupModel> {
    const result = await this.getGroupCase.execute(id);
    return result;
  }

  async postGroup(group: GroupModel): Promise<GroupModel> {
    const result = await this.postGroupCase.execute(group);
    return result;
  }

  async postGroupJoinByCode(code: string): Promise<JoinGroupResult> {
    const result = await this.postGroupJoinByCodeCase.execute(code);
    return result;
  }
  async inviteGroupMember(id: number, user_id: number): Promise<void> {
    const result = await this.inviteGroupMemberCase.execute(id, user_id);
    return result;
  }

  async putGroup(id: number, name: string): Promise<void> {
    const result = await this.putGroupCase.execute(id, name);
    return result;
  }

  async deleteGroup(id: number): Promise<void> {
    const result = await this.deleteGroupCase.execute(id);
    return result;
  }
  async deleteGroupMember(id: number, member_id: number): Promise<void> {
    const result = await this.deleteGroupMemberCase.execute(id, member_id);
    return result;
  }
}
