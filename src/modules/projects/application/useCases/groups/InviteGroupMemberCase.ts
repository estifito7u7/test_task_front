import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";

export class InviteGroupMemberCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(id: number, user_id: number): Promise<void> {
    return await this.groupRepository.inviteGroupMember(id, user_id);
  }
}
