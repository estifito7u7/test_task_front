import { EvidenceModel } from "../../domain/models/EvidenceModel";
import type { EvidenceRepository } from "../../domain/repositories/evidence.repository";
import { GetEvidencesCase } from "../useCases/evidences/GetEvidencesCase";
import { PostEvidenceCase } from "../useCases/evidences/PostEvidenceCase";
import { PutEvidenceCase } from "../useCases/evidences/PutEvidenceCase";
import { DeleteEvidenceCase } from "../useCases/evidences/DeleteEvidenceCase";
export class EvidenceService {
  private evidencesHttpRepository: EvidenceRepository;
  private getEvidencesCase: GetEvidencesCase;
  private postEvidenceCase: PostEvidenceCase;
  private putEvidenceCase: PutEvidenceCase;
  private deleteEvidenceCase: DeleteEvidenceCase;
  constructor(repository: EvidenceRepository) {
    this.evidencesHttpRepository = repository;
    this.getEvidencesCase = new GetEvidencesCase(this.evidencesHttpRepository);
    this.postEvidenceCase = new PostEvidenceCase(this.evidencesHttpRepository);
    this.putEvidenceCase = new PutEvidenceCase(this.evidencesHttpRepository);
    this.deleteEvidenceCase = new DeleteEvidenceCase(
      this.evidencesHttpRepository,
    );
  }

  async getEvidences(id?: number): Promise<EvidenceModel[]> {
    const result = await this.getEvidencesCase.execute(id);
    return result;
  }

  async postEvidence(data: EvidenceModel): Promise<EvidenceModel> {
    const result = await this.postEvidenceCase.execute(data);
    return result;
  }

  async putEvidence(data: EvidenceModel): Promise<EvidenceModel> {
    const result = await this.putEvidenceCase.execute(data);
    return result;
  }

  async deleteEvidence(data: number): Promise<void> {
    const result = await this.deleteEvidenceCase.execute(data);
    return result;
  }
}
