// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { GroupRepository } from "../../domain/repositories/group.repository";
import { GroupModel, JoinGroupResult } from "../../domain/models/GroupModel";
import { GroupSuggestedUserModel } from "../../domain/models/GroupSuggestedUserModel";

export class GroupsHttpRepository implements GroupRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/groups/";

  async getGroups(): Promise<GroupModel[]> {
    const response: AxiosResponse<GroupModel[]> = await this.httpClient.get(
      this.basepath,
    );
    return response.data;
  }
  async getGroupsSuggestedUsers(): Promise<GroupSuggestedUserModel[]> {
    const url = `${this.basepath}suggested_users/`;
    const response = await this.httpClient.get<GroupSuggestedUserModel[]>(url);
    return response.data;
  }
  async getGroup(id: number): Promise<GroupModel> {
    const url = `${this.basepath}${id}/`;
    const response = await this.httpClient.get<GroupModel>(url);
    return response.data;
  }
  async postGroup(group: GroupModel): Promise<GroupModel> {
    const response = await this.httpClient.post<GroupModel>(
      this.basepath,
      group,
    );
    return response.data;
  }
  async postGroupJoinByCode(code: string): Promise<JoinGroupResult> {
    const url = `${this.basepath}join_by_code/`;
    const response = await this.httpClient.post<JoinGroupResult>(url, { code });
    return response.data;
  }
  async inviteGroupMember(id: number, user_id: number): Promise<void> {
    const url = `${this.basepath}${id}/invite_member/`;
    await this.httpClient.post<void>(url, {
      user_id,
    });
  }
  async putGroup(id: number, code: string): Promise<void> {
    const url = `${this.basepath}${id}/`;
    await this.httpClient.patch<void>(url, code);
  }
  async deleteGroup(id: number): Promise<void> {
    const url = `${this.basepath}${id}/`;
    await this.httpClient.delete<void>(url);
  }
  async deleteGroupMember(id: number, member_id: number): Promise<void> {
    const url = `${this.basepath}${id}/remove_member/`;
    await this.httpClient.post<void>(url, {
      user_id: member_id,
    });
  }
}
