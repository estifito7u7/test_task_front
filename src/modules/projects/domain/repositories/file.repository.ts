import { AxiosResponse } from "axios";
import { FilesModel } from "../models/FIlesModel";


export interface FileRepository {
	getFiles(id?:number): Promise<FilesModel[]>;
	postFile(data: FormData): Promise<FilesModel>;
	putFile(data: File[]): Promise<FilesModel>;
	deleteFile(data: number): Promise<AxiosResponse>;
}
