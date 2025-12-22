
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";



export class GetAllfilesByProjectCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(project_id:number): Promise<FilesModel[]> {
        return await this.reviewTaskRepository.getAllfilesByProject(project_id );
    }
}


