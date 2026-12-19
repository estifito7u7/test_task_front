import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";

export class PutFileCase {
  constructor(private readonly fileRepository: FileRepository) {}

  async execute(data: File[]): Promise<EvidenceModel> {
    return await this.fileRepository.putFile(data);
  }
}
