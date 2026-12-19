// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";

import { ReviewTaskRepository } from "../../domain/repositories/review_task.repository";
import {
  ReviewHistoryModel,
  SavedReviewHistory,
  ReviewTaskSendModel,
  ReviewTasksResponse,
} from "../../domain/models/ReviewTasksModel";
import { FilesModel } from "../../domain/models/FilesModel";

export class ReviewTasksHttpRepository implements ReviewTaskRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly reviewhistorytaskspath = "api/review-tasks/history/";

  async getReviewTasks(id: number): Promise<ReviewTasksResponse> {
    const url = `api/project/${id}/tasks/`;
    const response: AxiosResponse<ReviewTasksResponse> =
      await this.httpClient.get(url);
    return response.data;
  }
  async getReviewHistoryTasks(
    id: number,
  ): Promise<{ results: SavedReviewHistory[] }> {
    const url = `${this.reviewhistorytaskspath}${id}/`;
    const response: AxiosResponse<{ results: SavedReviewHistory[] }> =
      await this.httpClient.get(url);
    return response.data;
  }
  async getReviewHistoryTask(
    project_id: number,
    id: number,
  ): Promise<SavedReviewHistory> {
    const url = `${this.reviewhistorytaskspath}${project_id}/${id}`;
    const response: AxiosResponse<SavedReviewHistory> =
      await this.httpClient.get(url);
    return response.data;
  }
  async getAllfilesByProject(project_id: number): Promise<FilesModel[]> {
    const url = `api/projects/${project_id}/files/`;
    const response: AxiosResponse<FilesModel[]> =
      await this.httpClient.get(url);
    return response.data;
  }

  async downloadReviewReportPdf(project_id: number): Promise<Blob> {
    const url = `api/projects/${project_id}/review-report/pdf/`;
    const response: AxiosResponse<Blob> = await this.httpClient.get(url, {
      responseType: "blob",
    });
    return response.data;
  }

  async postReviewHistoryTasks(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel> {
    const url = `${this.reviewhistorytaskspath}${id}/`;
    const response: AxiosResponse<ReviewHistoryModel> =
      await this.httpClient.post(url, data);
    return response.data;
  }

  async postReviewTask(
    data: ReviewTaskSendModel,
  ): Promise<ReviewTaskSendModel> {
    const url = `api/review-tasks/save/`;
    const response: AxiosResponse<ReviewTaskSendModel> =
      await this.httpClient.post(url, data);
    return response.data;
  }

  async putReviewHistoryTasks(
    id: number,
    data: ReviewHistoryModel,
  ): Promise<ReviewHistoryModel> {
    const url = `${this.reviewhistorytaskspath}${id}/`;
    const response: AxiosResponse<ReviewHistoryModel> =
      await this.httpClient.put(url, data);
    return response.data;
  }

  async deleteReviewHistoryTasks(id: number): Promise<void> {
    const url = `${this.reviewhistorytaskspath}${id}/`;
    await this.httpClient.delete<number>(url);
  }
}
