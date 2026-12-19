import { EvidenceRepository } from "@/modules/projects/domain/repositories/evidence.repository";

export class DeleteEvidenceCase {
  constructor(private readonly evidenceRepository: EvidenceRepository) {}

  async execute(data: number): Promise<void> {
    return await this.evidenceRepository.deleteEvidence(data);
  }
}
