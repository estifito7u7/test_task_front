import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
export class DeleteGroupMemberCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(id: number, member_id: number): Promise<void> {
    return await this.groupRepository.deleteGroupMember(id, member_id);
  }
}
