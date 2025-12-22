
import {  ReviewTasksResponse } from "@/modules/projects/domain/models/ReviewTasksModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";



export class GetReviewTasksCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(id: number): Promise<ReviewTasksResponse> {
        return await this.reviewTaskRepository.getReviewTasks(id);
    }
}