import { AxiosResponse } from "axios";
import { GroupModel } from "../../domain/models/GroupModel";
import { GroupSuggestedUserModel } from "../../domain/models/GroupSuggestedUserModel";
import { GroupsHttpRepository } from "../../infrastructure/http/GroupsHttpRepository";
import { GetGroupsCase } from "../use-cases/Groups/GetGroupsCase";
import { GetGroupsSuggestedUsersCase } from "../use-cases/Groups/GetGroupsSuggestedUsersCase";
import { GetGroupCase } from "../use-cases/Groups/GetGroupCase";
import { PostGroupCase } from "../use-cases/Groups/PostGroupCase";
import { PostGroupJoinByCodeCase } from "../use-cases/Groups/PostGroupJoinByCodeCase";
import { PutGroupCase } from "../use-cases/Groups/PutGroupCase";
import { DeleteGroupCase } from "../use-cases/Groups/DeleteGroupCase";
import { DeleteGroupMemberCase } from "../use-cases/Groups/DeleteGroupMemberCase";
import { PostInvidedJoinByUserCase } from "../use-cases/Groups/PostInvidedJoinByUserCase";
class GroupsService {
  private groupsHttpRepository: GroupsHttpRepository;
  private getGroupsCase: GetGroupsCase;
  private getGroupsSuggestedUsersCase: GetGroupsSuggestedUsersCase;
  private getGroupCase: GetGroupCase;
  private postGroupCase: PostGroupCase;
  private postGroupJoinByCodeCase: PostGroupJoinByCodeCase;
  private postInvidedJoinByUserCase: PostInvidedJoinByUserCase;
  private putGroupCase: PutGroupCase;
  private deleteGroupCase: DeleteGroupCase;
  private deleteGroupMemberCase: DeleteGroupMemberCase;
  constructor() {
    this.groupsHttpRepository = new GroupsHttpRepository();
    this.getGroupsCase = new GetGroupsCase(this.groupsHttpRepository);
    this.getGroupsSuggestedUsersCase = new GetGroupsSuggestedUsersCase(
      this.groupsHttpRepository,
    );
    this.getGroupCase = new GetGroupCase(this.groupsHttpRepository);
    this.postGroupCase = new PostGroupCase(this.groupsHttpRepository);
    this.postGroupJoinByCodeCase = new PostGroupJoinByCodeCase(
      this.groupsHttpRepository,
    );
    this.postInvidedJoinByUserCase = new PostInvidedJoinByUserCase(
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

  async postGroupJoinByCode(code: string): Promise<AxiosResponse> {
    const result = await this.postGroupJoinByCodeCase.execute(code);
    return result;
  }
  async postInvidedJoinByUser(id: number ,user_id:number): Promise<AxiosResponse> {
    const result = await this.postInvidedJoinByUserCase.execute(id ,user_id);
    return result;
  }

  async putGroup(id: number, name: string): Promise<AxiosResponse> {
    const result = await this.putGroupCase.execute(id, name);
    return result;
  }

  async deleteGroup(id: number): Promise<AxiosResponse> {
    const result = await this.deleteGroupCase.execute(id);
    return result;
  }
  async deleteGroupMember(id: number , member_id:number): Promise<AxiosResponse> {
    const result = await this.deleteGroupMemberCase.execute(id, member_id);
    return result;
  }
}

const groupsService = new GroupsService();
export default groupsService;
