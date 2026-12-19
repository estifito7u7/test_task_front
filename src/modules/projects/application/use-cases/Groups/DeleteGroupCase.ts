import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import { AxiosResponse } from "axios";


export class DeleteGroupCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute(id:number ): Promise<AxiosResponse> {
        return await this.groupRepository.deleteGroup(id);
    }
}