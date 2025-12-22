
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";
import { AxiosResponse } from "axios";


export class DeleteTaskCase {
	constructor(private readonly taskRepository: TaskRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.taskRepository.deleteTask(data);
	}
}