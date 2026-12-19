import { GroupSuggestedUserModel } from "@/modules/projects/domain/models/GroupSuggestedUserModel";
import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";

export class GetGroupsSuggestedUsersCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(): Promise<GroupSuggestedUserModel[]> {
    return await this.groupRepository.getGroupsSuggestedUsers();
  }
}
