import { SavedReviewHistory } from "@/modules/projects/domain/models/ReviewTasksModel";
import { ReviewTaskRepository } from "@/modules/projects/domain/repositories/review_task.repository";

export class GetReviewTasksHistoryCase {
  constructor(private readonly reviewTaskRepository: ReviewTaskRepository) {}

  async execute(id: number): Promise<{ results: SavedReviewHistory[] }> {
    return await this.reviewTaskRepository.getReviewHistoryTasks(id);
  }
}
