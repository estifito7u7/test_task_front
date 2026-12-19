import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import type { UploadFileInput } from "@/modules/projects/domain/models/UploadFileInput";
import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";

export class PostFileCase {
  constructor(private readonly fileRepository: FileRepository) {}

  async execute(data: UploadFileInput): Promise<FilesModel> {
    return await this.fileRepository.postFile(data);
  }
}
