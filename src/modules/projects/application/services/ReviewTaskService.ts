import {
  ReviewHistoryModel,
  SavedReviewHistory,
  ReviewTaskSendModel,
  ReviewTasksResponse,
} from "../../domain/models/ReviewTasksModel";
import { GetReviewTasksHistoryCase } from "../useCases/reviewTasks/GetReviewTasksHistoryCase";
import type { ReviewTaskRepository } from "../../domain/repositories/review_task.repository";
import { PostReviewTasksHistoryCase } from "../useCases/reviewTasks/PostReviewTasksHistoryCase";
import { PutReviewTasksHistoryCase } from "../useCases/reviewTasks/PutReviewTasksHistoryCase";
import { DeleteReviewTasksHistoryCase } from "../useCases/reviewTasks/DeleteReviewTasksHistoryCase";
import { GetReviewTasksCase } from "../useCases/reviewTasks/GetReviewTasksCase";
import { GetReviewTaskHistoryCase } from "../useCases/reviewTasks/GetReviewTaskHistoryCase";
import { PostReviewTaskCase } from "../useCases/reviewTasks/PostReviewTaskCase";
import { FilesModel } from "../../domain/models/FilesModel";
import { GetAllfilesByProjectCase } from "../useCases/reviewTasks/GetAllfilesByProjectCase";
export class ReviewTaskService {
  private reviewTasksHttpRepository: ReviewTaskRepository;
  private getReviewTasksCase: GetReviewTasksCase;
  private getReviewTasksHistoryCase: GetReviewTasksHistoryCase;
  private getReviewTaskHistoryCase: GetReviewTaskHistoryCase;
  private getAllfilesByProjectCase: GetAllfilesByProjectCase;
  private postReviewTasksHistoryCase: PostReviewTasksHistoryCase;
  private postReviewTaskCase: PostReviewTaskCase;
  private putReviewTasksHistoryCase: PutReviewTasksHistoryCase;
  private deleteReviewTasksHistoryCase: DeleteReviewTasksHistoryCase;

  constructor(repository: ReviewTaskRepository) {
    this.reviewTasksHttpRepository = repository;
    this.getReviewTasksCase = new GetReviewTasksCase(
      this.reviewTasksHttpRepository,
    );
    this.getReviewTaskHistoryCase = new GetReviewTaskHistoryCase(
      this.reviewTasksHttpRepository,
    );
    this.getAllfilesByProjectCase = new GetAllfilesByProjectCase(
      this.reviewTasksHttpRepository,
    );
    this.getReviewTasksHistoryCase = new GetReviewTasksHistoryCase(
      this.reviewTasksHttpRepository,
    );
    this.postReviewTasksHistoryCase = new PostReviewTasksHistoryCase(
      this.reviewTasksHttpRepository,
    );
    this.postReviewTaskCase = new PostReviewTaskCase(
      this.reviewTasksHttpRepository,
    );
    this.putReviewTasksHistoryCase = new PutReviewTasksHistoryCase(
      this.reviewTasksHttpRepository,
    );
    this.deleteReviewTasksHistoryCase = new DeleteReviewTasksHistoryCase(
      this.reviewTasksHttpRepository,
    );
  }

  async getReviewTasks(id: number): Promise<ReviewTasksResponse> {
    const result = await this.getReviewTasksCase.execute(id);
    return result;
  }
  async getReviewHistoryTasks(
    id: number,
  ): Promise<{ results: SavedReviewHistory[] }> {
    const result = await this.getReviewTasksHistoryCase.execute(id);
    return result;
  }

  async getReviewHistoryTask(
    project_id: number,
    id: number,
  ): Promise<SavedReviewHistory> {
    const result = await this.getReviewTaskHistoryCase.execute(project_id, id);
    return result;
  }

  async getAllfilesByProject(project_id: number): Promise<FilesModel[]> {
    const result = await this.getAllfilesByProjectCase.execute(project_id);
    return result;
  }

  async downloadReviewReportPdf(project_id: number): Promise<Blob> {
    const result =
      await this.reviewTasksHttpRepository.downloadReviewReportPdf(project_id);
    return result;
  }

  async postReviewHistoryTask(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel> {
    const result = await this.postReviewTasksHistoryCase.execute(id, data);
    return result;
  }

  async postReviewTask(
    data: ReviewTaskSendModel,
  ): Promise<ReviewTaskSendModel> {
    const result = await this.postReviewTaskCase.execute(data);
    return result;
  }

  async putReviewHistoryTask(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel> {
    const result = await this.putReviewTasksHistoryCase.execute(id, data);
    return result;
  }

  async deleteReviewHistoryTask(id: number): Promise<void> {
    const result = await this.deleteReviewTasksHistoryCase.execute(id);
    return result;
  }
}
