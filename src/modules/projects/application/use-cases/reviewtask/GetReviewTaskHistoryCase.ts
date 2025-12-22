
import {  ReviewHistoryModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";



export class GetReviewTaskHistoryCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(project_id:number,id: number): Promise<ReviewHistoryModel> {
        return await this.reviewTaskRepository.getReviewHistoryTask(project_id , id);
    }
}