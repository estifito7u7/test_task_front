
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";
import { AxiosResponse } from "axios";



export class PostTaskDuplicateCase {
	constructor(private readonly taskRepository: TaskRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.taskRepository.postTaskDuplicate(data);
	}
}