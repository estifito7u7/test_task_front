// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { GroupRepository } from "../../domain/repositories/group.repository";
import { GroupModel } from "../../domain/models/GroupModel";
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
    return response;
  }
  async postGroupJoinByCode(code: string): Promise<AxiosResponse> {
    const url = `${this.basepath}join_by_code/`;
    const response = await this.httpClient.post<AxiosResponse>(url, {code:code});
    return response;
  }
  async postInvidedJoinByUser(id: number ,user_id:number): Promise<AxiosResponse> {
    const url = `${this.basepath}${id}/invite_member/`;
    const response = await this.httpClient.post<AxiosResponse>(url, {
   user_id
    });
    return response;
  }
  async putGroup(id: number, code: string): Promise<AxiosResponse> {
    const url = `${this.basepath}${id}/`;
    const response = await this.httpClient.patch<AxiosResponse>(url, code);
    return response;
  }
  async deleteGroup(id: number): Promise<AxiosResponse> {
    const url = `${this.basepath}${id}/`;
    const response = await this.httpClient.delete<AxiosResponse>(url);
    return response;
  }
  async deleteGroupMember(id: number, member_id:number): Promise<AxiosResponse> {
    const url = `${this.basepath}${id}/remove_member/`;
    const response = await this.httpClient.post<AxiosResponse>(url , {
user_id: member_id
});
    return response;
  }
}
