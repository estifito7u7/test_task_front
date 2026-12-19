import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { EvidenceRepository } from "@/modules/projects/domain/repositories/evidence.repository";

export class GetEvidencesCase {
  constructor(private readonly evidenceRepository: EvidenceRepository) {}

  async execute(id?: number): Promise<EvidenceModel[]> {
    return await this.evidenceRepository.getEvidences(id);
  }
}
