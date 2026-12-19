import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import type { JoinGroupResult } from "@/modules/projects/domain/models/GroupModel";

export class PostGroupJoinByCodeCase {
  constructor(private readonly groupRepository: GroupRepository) {}

  async execute(code: string): Promise<JoinGroupResult> {
    return await this.groupRepository.postGroupJoinByCode(code);
  }
}
