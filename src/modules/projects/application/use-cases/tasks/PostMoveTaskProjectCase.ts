
import { TaskMoveProjectModel } from "@/modules/projects/domain/models/TaskMoveProjectModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";
import { AxiosResponse } from "axios";



export class PostMoveTaskProjectCase {
	constructor(private readonly taskRepository: TaskRepository) {}

	async execute(id: number , data:TaskMoveProjectModel): Promise<AxiosResponse> {
		return await this.taskRepository.postMoveTaskProject(id,data);
	}
}