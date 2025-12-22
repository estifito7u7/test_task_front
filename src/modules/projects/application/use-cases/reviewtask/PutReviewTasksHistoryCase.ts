
import {  ReviewHistoryModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";



export class PutReviewTasksHistoryCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(id: number , data:ReviewHistoryModel): Promise<ReviewHistoryModel> {
        return await this.reviewTaskRepository.putReviewHistoryTasks(id , data);
    }
}