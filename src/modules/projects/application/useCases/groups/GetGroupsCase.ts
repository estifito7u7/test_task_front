import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
export class GetGroupsCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(): Promise<GroupModel[]> {
    return await this.groupRepository.getGroups();
  }
}
