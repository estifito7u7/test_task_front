import { FilesModel } from "../models/FilesModel";
import type { UploadFileInput } from "../models/UploadFileInput";

export interface FileRepository {
  getFiles(id?: number): Promise<FilesModel[]>;
  postFile(data: UploadFileInput): Promise<FilesModel>;
  putFile(data: File[]): Promise<FilesModel>;
  deleteFile(data: number): Promise<void>;
}
