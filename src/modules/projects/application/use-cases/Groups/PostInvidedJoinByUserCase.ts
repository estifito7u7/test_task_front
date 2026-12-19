import { GroupRepository } from "@/modules/projects/domain/repositories/group.repository";
import { AxiosResponse } from "axios";


export class PostInvidedJoinByUserCase {
    constructor(private readonly groupRepository: GroupRepository) {}

    async execute(id:number , user_id:number ): Promise<AxiosResponse> {
        return await this.groupRepository.postInvidedJoinByUser(id ,user_id);
    }
}