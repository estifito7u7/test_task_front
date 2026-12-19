import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { ArchivedRepository } from "../../domain/repositories/archived.repository";
import { ArchivedProjectsPage } from "../../domain/models/ArchivedProjectModel";

export class ArchivedHttpRepository implements ArchivedRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/archived-projects/";

  async getArchivesProjects(
    page: number,
    search: string,
    priority: string,
  ): Promise<ArchivedProjectsPage> {
    const response: AxiosResponse<ArchivedProjectsPage> =
      await this.httpClient.get(this.basepath, {
        params: { page, search, ...(priority ? { priority } : {}) },
      });
    return response.data;
  }
  async postRestoreProject(id: number): Promise<void> {
    const url = `${this.basepath}${id}/restore/`;
    await this.httpClient.post<void>(url, id);
  }
}
