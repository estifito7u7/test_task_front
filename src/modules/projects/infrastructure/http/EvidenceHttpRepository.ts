// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { EvidenceRepository } from "../../domain/repositories/evidence.repository";
import { EvidenceModel } from "../../domain/models/EvidenceModel";

export class EvidencesHttpRepository implements EvidenceRepository {
  constructor(private readonly httpClient = HttpClient) {}
  private readonly basepath = "api/evidences/";

  async getEvidences(id?: number): Promise<EvidenceModel[]> {
    const response: AxiosResponse<EvidenceModel[]> = await this.httpClient.get(
      id ? `${this.basepath}?task_id=${id}` : this.basepath,
    );
    return response.data;
  }
  async postEvidence(data: EvidenceModel): Promise<EvidenceModel> {
    const response = await this.httpClient.post<EvidenceModel>(
      this.basepath,
      data,
    );
    return response.data;
  }
  async putEvidence(data: EvidenceModel): Promise<EvidenceModel> {
    const url = `${this.basepath}${data.id}/`;
    const response = await this.httpClient.put<EvidenceModel>(url, data);
    return response.data;
  }
  async deleteEvidence(data: number): Promise<void> {
    const url = `${this.basepath}${data}/`;
    await this.httpClient.delete<number>(url);
  }
}
