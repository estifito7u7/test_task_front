import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";

export class GetFilesCase {
  constructor(private readonly fileRepository: FileRepository) {}

  async execute(id?: number): Promise<FilesModel[]> {
    return await this.fileRepository.getFiles(id);
  }
}
