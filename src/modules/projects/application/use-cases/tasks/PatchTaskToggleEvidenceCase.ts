
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";
import { AxiosResponse } from "axios";



export class PatchTaskToggleEvidenceCase {
	constructor(private readonly taskRepository: TaskRepository) {}

	async execute(id: number , state:boolean): Promise<AxiosResponse> {
		return await this.taskRepository.patchTaskToggleEvidence(id, state);
	}
}