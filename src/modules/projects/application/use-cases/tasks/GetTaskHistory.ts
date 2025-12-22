
import { TaskHistoryModel } from "@/modules/projects/domain/models/TaskHistoryModel";
import { TaskRepository } from "@/modules/projects/domain/repositories/task.repository";



export class GetTaskHistoryCase {
    constructor(private readonly taskRepository: TaskRepository) {}

    async execute(data: number): Promise<TaskHistoryModel[]> {
        return await this.taskRepository.getTaskHistory(data);
    }
}