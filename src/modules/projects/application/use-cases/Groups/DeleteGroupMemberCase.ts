import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import { AxiosResponse } from "axios";
export class DeleteGroupMemberCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute( id:number, member_id:number): Promise<AxiosResponse> {
        return await this.groupRepository.deleteGroupMember(id, member_id);
    }
}