// TechieHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { EvidenceModel } from "../../domain/models/EvidenceModel";
import { FileRepository } from "../../domain/repositories/file.repository";
import { FilesModel } from "../../domain/models/FIlesModel";

export class FilesHttpRepository implements FileRepository {
	constructor(private readonly httpClient = HttpClient) {}
	private readonly basepath = "api/files/";

	async getFiles(id?:number): Promise<FilesModel[]> {
		const response: AxiosResponse<FilesModel[]> = await this.httpClient.get( id ? `${this.basepath}?evidence_id=${id}` : this.basepath);
		return response.data;
	}
	async postFile(data: FormData): Promise<FilesModel> {
		const response = await this.httpClient.post<FilesModel>(this.basepath, data);
		return response.data;
	}
	async putFile(data: File[]): Promise<FilesModel> {
		const url = `${this.basepath}${data}/`;
		const response = await this.httpClient.put<EvidenceModel>(url, data);
		return response.data;
	}
	async deleteFile(data: number): Promise<AxiosResponse> {
		const url = `${this.basepath}${data}/`;
		const response = await this.httpClient.delete<number>(url);
		return response;
	}
	
}
