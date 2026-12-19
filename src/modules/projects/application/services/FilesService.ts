import { FilesModel } from "../../domain/models/FilesModel";
import { GetFilesCase } from "../useCases/files/GetFilesCase";
import { PostFileCase } from "../useCases/files/PostFileCase";
import { PutFileCase } from "../useCases/files/PutFileCase";
import { DeleteFileCase } from "../useCases/files/DeleteFileCase";
import type { FileRepository } from "../../domain/repositories/file.repository";
import type { UploadFileInput } from "../../domain/models/UploadFileInput";
export class FilesService {
  private filesHttpRepository: FileRepository;
  private getFilesCase: GetFilesCase;
  private postFileCase: PostFileCase;
  private putFileCase: PutFileCase;
  private deleteFileCase: DeleteFileCase;
  constructor(repository: FileRepository) {
    this.filesHttpRepository = repository;
    this.getFilesCase = new GetFilesCase(this.filesHttpRepository);
    this.postFileCase = new PostFileCase(this.filesHttpRepository);
    this.putFileCase = new PutFileCase(this.filesHttpRepository);
    this.deleteFileCase = new DeleteFileCase(this.filesHttpRepository);
  }

  async getFiles(id?: number): Promise<FilesModel[]> {
    const result = await this.getFilesCase.execute(id);
    return result;
  }

  async postFile(data: UploadFileInput): Promise<FilesModel> {
    const result = await this.postFileCase.execute(data);
    return result;
  }

  async putFile(data: File[]): Promise<FilesModel> {
    const result = await this.putFileCase.execute(data);
    return result;
  }

  async deleteFile(data: number): Promise<void> {
    const result = await this.deleteFileCase.execute(data);
    return result;
  }
}
