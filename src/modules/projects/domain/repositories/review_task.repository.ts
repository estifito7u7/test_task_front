import {
  ReviewHistoryModel,
  SavedReviewHistory,
  ReviewTaskSendModel,
  ReviewTasksResponse,
} from "../models/ReviewTasksModel";
import { FilesModel } from "../models/FilesModel";

export interface ReviewTaskRepository {
  getReviewTasks(id: number): Promise<ReviewTasksResponse>;
  getReviewHistoryTasks(id: number): Promise<{ results: SavedReviewHistory[] }>;
  getReviewHistoryTask(
    project_id: number,
    id: number,
  ): Promise<SavedReviewHistory>;
  getAllfilesByProject(project_id: number): Promise<FilesModel[]>;
  downloadReviewReportPdf(project_id: number): Promise<Blob>;
  postReviewHistoryTasks(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel>;
  postReviewTask(data: ReviewTaskSendModel): Promise<ReviewTaskSendModel>;
  putReviewHistoryTasks(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel>;
  deleteReviewHistoryTasks(id: number): Promise<void>;
}
