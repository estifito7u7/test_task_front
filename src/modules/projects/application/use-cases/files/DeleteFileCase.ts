
import { FileRepository } from "@/modules/projects/domain/repositories/file.repository";
import { AxiosResponse } from "axios";


export class DeleteFileCase {
	constructor(private readonly fileRepository: FileRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.fileRepository.deleteFile(data);
	}
}