import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";

export class PostGroupCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(group: GroupModel): Promise<GroupModel> {
    return await this.groupRepository.postGroup(group);
  }
}
