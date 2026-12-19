
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { ArchivedRepository } from "../../domain/repositories/archived.repository";
import { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";

export class ArchivedHttpRepository implements ArchivedRepository {
	constructor(private readonly httpClient = HttpClient) {}
	private readonly basepath = "api/archived-projects/";

	async getArchivesProjects(): Promise<ArchivedProjectModel[]> {
		const response: AxiosResponse<ArchivedProjectModel[]> = await this.httpClient.get(this.basepath);
		return response.data;
	}
	async postRestoreProject(id:number): Promise<AxiosResponse> {
		const url = `${this.basepath}${id}/restore/`
		const response = await this.httpClient.post<AxiosResponse>(url, id);
		return response.data;
	
	}
}
