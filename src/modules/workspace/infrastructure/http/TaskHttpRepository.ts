import HttpClient from "@/core/api/Http";
import type {
  TaskPageModel,
  TaskQueryModel,
} from "../../domain/models/TaskPageModel";
import type { TaskRepository } from "../../domain/repositories/task.repository";

export class TaskHttpRepository implements TaskRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/workspace/tasks/";

  async getTasks(
    query: TaskQueryModel,
    signal?: AbortSignal,
  ): Promise<TaskPageModel> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, value]) => value !== ""),
    );
    const response = await this.httpClient.get<TaskPageModel>(this.basepath, {
      params,
      signal,
    });
    return response.data;
  }
}
