

import { ReviewTaskSendModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";



export class PostReviewTaskCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(data:ReviewTaskSendModel): Promise<ReviewTaskSendModel> {
        return await this.reviewTaskRepository.postReviewTask(data);
    }
}