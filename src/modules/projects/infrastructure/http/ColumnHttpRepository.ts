// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";

import { ColumnRepository } from "../../domain/repositories/column.repository";
import { ColumnModel } from "../../domain/models/ColumnModel";

export class ColumnsHttpRepository implements ColumnRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/columns/";

  async getColumns(): Promise<ColumnModel[]> {
    const response: AxiosResponse<ColumnModel[]> = await this.httpClient.get(
      this.basepath,
    );
    return response.data;
  }
  async postColumn(data: ColumnModel): Promise<ColumnModel> {
    const response = await this.httpClient.post<ColumnModel>(
      this.basepath,
      data,
    );
    return response.data;
  }
  async putColumn(data: ColumnModel): Promise<ColumnModel> {
    const url = `${this.basepath}${data.id}/`;
    const response = await this.httpClient.put<ColumnModel>(url, data);
    return response.data;
  }
  async deleteColumn(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }
}
