import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import { AxiosResponse } from "axios";


export class PutGroupCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute(id:number , name:string ): Promise<AxiosResponse> {
        return await this.groupRepository.putGroup(id , name);
    }
}