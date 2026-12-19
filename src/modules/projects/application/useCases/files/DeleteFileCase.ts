import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";

export class DeleteFileCase {
  constructor(private readonly fileRepository: FileRepository) {}

  async execute(data: number): Promise<void> {
    return await this.fileRepository.deleteFile(data);
  }
}
