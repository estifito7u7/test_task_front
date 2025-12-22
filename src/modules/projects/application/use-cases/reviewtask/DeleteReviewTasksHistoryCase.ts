
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";
import { AxiosResponse } from "axios";



export class DeleteReviewTasksHistoryCase {
    constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

    async execute(id: number): Promise<AxiosResponse> {
        return await this.reviewTaskRepository.deleteReviewHistoryTasks(id );
    }
}