import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";

export class PutGroupCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(id: number, name: string): Promise<void> {
    return await this.groupRepository.putGroup(id, name);
  }
}
