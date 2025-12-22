import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";




export class PostFileCase {
	constructor(private readonly fileRepository: FileRepository) {}

	async execute(data: FormData): Promise<EvidenceModel> {
		return await this.fileRepository.postFile(data);
	}
}