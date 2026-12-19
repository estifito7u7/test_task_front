import { TaskModel } from "../../domain/models/TaskModel";
import type { TaskRepository } from "../../domain/repositories/task.repository";
import { GetTasksCase } from "../useCases/tasks/GetTasksCase";
import { PostTaskCase } from "../useCases/tasks/PostTaskCase";
import { PutTaskCase } from "../useCases/tasks/PutTaskCase";
import { DeleteTaskCase } from "../useCases/tasks/DeleteTaskCase";
import { PostTaskDuplicateCase } from "../useCases/tasks/PostTaskDuplicateCase";
import { PostMoveTaskProjectCase } from "../useCases/tasks/PostMoveTaskProjectCase";
import { TaskMoveProjectModel } from "../../domain/models/TaskMoveProjectModel";
import { GetTaskHistoryCase } from "../useCases/tasks/GetTaskHistoryCase";
import { TaskHistoryModel } from "../../domain/models/TaskHistoryModel";
import { PatchTaskToggleEvidenceCase } from "../useCases/tasks/PatchTaskToggleEvidenceCase";
export class TasksService {
  private getTasksCase: GetTasksCase;
  private postTaskCase: PostTaskCase;
  private postTaskDuplicateCase: PostTaskDuplicateCase;
  private postMoveTaskProjectCase: PostMoveTaskProjectCase;
  private putTaskCase: PutTaskCase;
  private deleteTaskCase: DeleteTaskCase;
  private getTaskHistoryCase: GetTaskHistoryCase;
  private patchTaskToggleEvidenceCase: PatchTaskToggleEvidenceCase;
  constructor(taskRepository: TaskRepository) {
    this.getTasksCase = new GetTasksCase(taskRepository);
    this.postTaskCase = new PostTaskCase(taskRepository);
    this.postTaskDuplicateCase = new PostTaskDuplicateCase(taskRepository);
    this.postMoveTaskProjectCase = new PostMoveTaskProjectCase(taskRepository);
    this.putTaskCase = new PutTaskCase(taskRepository);
    this.deleteTaskCase = new DeleteTaskCase(taskRepository);
    this.getTaskHistoryCase = new GetTaskHistoryCase(taskRepository);
    this.patchTaskToggleEvidenceCase = new PatchTaskToggleEvidenceCase(
      taskRepository,
    );
  }

  async getTasks(): Promise<TaskModel[]> {
    const result = await this.getTasksCase.execute();
    return result;
  }

  async postTask(data: TaskModel): Promise<TaskModel> {
    const result = await this.postTaskCase.execute(data);
    return result;
  }
  async postTaskDuplicate(data: number): Promise<void> {
    const result = await this.postTaskDuplicateCase.execute(data);
    return result;
  }

  async postMoveTaskProject(
    id: number,
    data: TaskMoveProjectModel,
  ): Promise<void> {
    const result = await this.postMoveTaskProjectCase.execute(id, data);
    return result;
  }

  async putTask(data: TaskModel): Promise<TaskModel> {
    const result = await this.putTaskCase.execute(data);
    return result;
  }

  async deleteTask(data: number): Promise<void> {
    const result = await this.deleteTaskCase.execute(data);
    return result;
  }

  async getTaskHistory(data: number): Promise<TaskHistoryModel[]> {
    const result = await this.getTaskHistoryCase.execute(data);
    return result;
  }

  async patchTaskToggleEvidence(id: number, state: boolean): Promise<void> {
    const result = await this.patchTaskToggleEvidenceCase.execute(id, state);
    return result;
  }
}
