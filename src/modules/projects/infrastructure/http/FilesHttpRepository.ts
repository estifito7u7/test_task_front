// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { EvidenceModel } from "../../domain/models/EvidenceModel";
import { FileRepository } from "../../domain/repositories/file.repository";
import { FilesModel } from "../../domain/models/FilesModel";
import type { UploadFileInput } from "../../domain/models/UploadFileInput";

export class FilesHttpRepository implements FileRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/files/";

  async getFiles(id?: number): Promise<FilesModel[]> {
    const response: AxiosResponse<FilesModel[]> = await this.httpClient.get(
      id ? `${this.basepath}?evidence_id=${id}` : this.basepath,
    );
    return response.data;
  }
  async postFile(data: UploadFileInput): Promise<FilesModel> {
    const form = new FormData();
    form.append("evidence", String(data.evidenceId));
    form.append(
      "file",
      data.file,
      data.file instanceof File ? data.file.name : "file",
    );
    const response = await this.httpClient.post<FilesModel>(
      this.basepath,
      form,
    );
    return response.data;
  }
  async putFile(data: File[]): Promise<FilesModel> {
    const url = `${this.basepath}${data}/`;
    const response = await this.httpClient.put<EvidenceModel>(url, data);
    return response.data;
  }
  async deleteFile(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }
}
