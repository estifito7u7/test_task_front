import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";

export class DeleteGroupCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(id: number): Promise<void> {
    return await this.groupRepository.deleteGroup(id);
  }
}
