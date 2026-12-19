// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { TaskRepository } from "../../domain/repositories/task.repository";
import { TaskModel } from "../../domain/models/TaskModel";
import { TaskMoveProjectModel } from "../../domain/models/TaskMoveProjectModel";
import { TaskHistoryModel } from "../../domain/models/TaskHistoryModel";

export class TaskHttpRepository implements TaskRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/tasks/";

  async getTasks(): Promise<TaskModel[]> {
    const response: AxiosResponse<TaskModel[]> = await this.httpClient.get(
      this.basepath,
    );
    return response.data;
  }
  async postTask(data: TaskModel): Promise<TaskModel> {
    const response = await this.httpClient.post<TaskModel>(this.basepath, data);
    return response.data;
  }
  async postTaskDuplicate(data: number): Promise<void> {
    const url = `${this.basepath}${data}/duplicate/`;
    await this.httpClient.post<TaskModel>(url, {});
  }

  async patchTaskToggleEvidence(id: number, state: boolean): Promise<void> {
    const url = `${this.basepath}${id}/toggle_is_evidence/`;
    await this.httpClient.patch<TaskModel>(url, { is_evidence: state });
  }
  async postMoveTaskProject(
    id: number,
    data: TaskMoveProjectModel,
  ): Promise<void> {
    const url = `${this.basepath}${id}/move_project/`;
    await this.httpClient.patch<TaskModel>(url, data);
  }
  async putTask(data: TaskModel): Promise<TaskModel> {
    const url = `${this.basepath}${data.id}/`;
    const response = await this.httpClient.put<TaskModel>(url, data);
    return response.data;
  }
  async deleteTask(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }
  async getTaskHistory(data: number): Promise<TaskHistoryModel[]> {
    const url = `${this.basepath}${data}/history`;
    const response = await this.httpClient.get<TaskHistoryModel[]>(url);
    return response.data;
  }
}
