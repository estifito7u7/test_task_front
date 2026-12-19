import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import { AxiosResponse } from "axios";


export class PostGroupJoinByCodeCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute(code:string ): Promise<AxiosResponse> {
        return await this.groupRepository.postGroupJoinByCode(code);
    }
}