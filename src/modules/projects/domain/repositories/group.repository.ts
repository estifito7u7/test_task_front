import { AxiosResponse } from "axios";
import { GroupModel } from "../models/GroupModel";
import { GroupSuggestedUserModel } from "../models/GroupSuggestedUserModel";


export interface GroupRepository {
    getGroups(): Promise<GroupModel[]>;
    getGroupsSuggestedUsers(): Promise<GroupSuggestedUserModel[]>;
    getGroup(id:number): Promise<GroupModel>;
    postGroup(group:GroupModel): Promise<GroupModel>;
    postGroupJoinByCode(code:string): Promise<AxiosResponse>;
    postInvidedJoinByUser(id: number ,user_id:number): Promise<AxiosResponse>;
    putGroup(id:number , name:string): Promise<AxiosResponse>;
    deleteGroup(id:number ): Promise<AxiosResponse>;
    deleteGroupMember(id:number, member_id:number): Promise<AxiosResponse>;
}
