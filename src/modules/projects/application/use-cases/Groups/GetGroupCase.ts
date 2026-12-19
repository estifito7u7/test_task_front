import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
export class GetGroupCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute(id:number ): Promise<GroupModel> {
        return await this.groupRepository.getGroup(id);
    }
}