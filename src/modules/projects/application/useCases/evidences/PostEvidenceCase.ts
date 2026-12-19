import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { EvidenceRepository } from "@/modules/projects/domain/repositories/evidence.repository";

export class PostEvidenceCase {
  constructor(private readonly evidenceRepository: EvidenceRepository) {}

  async execute(data: EvidenceModel): Promise<EvidenceModel> {
    return await this.evidenceRepository.postEvidence(data);
  }
}
