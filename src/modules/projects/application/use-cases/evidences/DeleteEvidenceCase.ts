import { EvidenceRepository } from "@/modules/projects/domain/repositories/evidence.repository";
import { AxiosResponse } from "axios";


export class DeleteEvidenceCase {
	constructor(private readonly evidenceRepository: EvidenceRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.evidenceRepository.deleteEvidence(data);
	}
}