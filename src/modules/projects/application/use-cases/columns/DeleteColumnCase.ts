import { ColumnRepository } from "@/modules/projects/domain/repositories/column.repository";
import { AxiosResponse } from "axios";


export class DeleteColumnCase {
	constructor(private readonly columnRepository: ColumnRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.columnRepository.deleteColumn(data);
	}
}