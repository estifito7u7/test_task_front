
import { AxiosResponse } from "axios";
import { TaskModel } from "../../domain/models/TaskModel";
import { TaskHttpRepository } from "../../infrastructure/http/TaskHttpRepository";
import { GetTasksCase } from "../use-cases/tasks/GetTasksCase";
import { PostTaskCase } from "../use-cases/tasks/PostTaskCase";
import { PutTaskCase } from "../use-cases/tasks/PutTaskCase";
import { DeleteTaskCase } from "../use-cases/tasks/DeleteTaskCase";
import { PostTaskDuplicateCase } from "../use-cases/tasks/PostTaskDuplicateCase";
import { PostMoveTaskProjectCase } from "../use-cases/tasks/PostMoveTaskProjectCase";
import { TaskMoveProjectModel } from "../../domain/models/TaskMoveProjectModel";
import { GetTaskHistoryCase } from "../use-cases/tasks/GetTaskHistory";
import { TaskHistoryModel } from "../../domain/models/TaskHistoryModel";
import { PatchTaskToggleEvidenceCase } from "../use-cases/tasks/PatchTaskToggleEvidenceCase";
class TasksService {
    private tasksHttpRepository: TaskHttpRepository;
    private getTasksCase: GetTasksCase;
    private postTaskCase: PostTaskCase;
    private postTaskDuplicateCase: PostTaskDuplicateCase;
    private postMoveTaskProjectCase: PostMoveTaskProjectCase;
    private putTaskCase: PutTaskCase;
    private deleteTaskCase: DeleteTaskCase;
    private getTaskHistoryCase: GetTaskHistoryCase;
    private patchTaskToggleEvidenceCase: PatchTaskToggleEvidenceCase;
    constructor() {
        this.tasksHttpRepository = new TaskHttpRepository();
        this.getTasksCase = new GetTasksCase(this.tasksHttpRepository);
        this.postTaskCase = new PostTaskCase(this.tasksHttpRepository);
        this.postTaskDuplicateCase = new PostTaskDuplicateCase(this.tasksHttpRepository);
        this.postMoveTaskProjectCase = new PostMoveTaskProjectCase(this.tasksHttpRepository);
        this.putTaskCase = new PutTaskCase(this.tasksHttpRepository);
        this.deleteTaskCase = new DeleteTaskCase(this.tasksHttpRepository);
        this.getTaskHistoryCase = new GetTaskHistoryCase(this.tasksHttpRepository);
        this.patchTaskToggleEvidenceCase = new PatchTaskToggleEvidenceCase(this.tasksHttpRepository);
    }

    async getTasks(): Promise<TaskModel[]> {
        const result = await this.getTasksCase.execute();
        return result;
    }

    async postTask(data:TaskModel): Promise<TaskModel> {
        const result = await this.postTaskCase.execute(data);
        return result;
    }
    async postTaskDuplicate(data:number): Promise<AxiosResponse> {
        const result = await this.postTaskDuplicateCase.execute(data);
        return result;
    }

    async postMoveTaskProject(id:number , data:TaskMoveProjectModel): Promise<AxiosResponse> {
        const result = await this.postMoveTaskProjectCase.execute(id,data);
        return result;
    }


    async putTask(data:TaskModel): Promise<TaskModel> {
        const result = await this.putTaskCase.execute(data);
        return result;
    }

    async deleteTask(data:number): Promise<AxiosResponse> {
        const result = await this.deleteTaskCase.execute(data);
        return result;
    }

    async getTaskHistory(data:number): Promise<TaskHistoryModel[]> {
        const result = await this.getTaskHistoryCase.execute(data);
        return result;
    }

      async patchTaskToggleEvidence(id:number , state:boolean): Promise<AxiosResponse> {
        const result = await this.patchTaskToggleEvidenceCase.execute(id,state);
        return result;
    }
    
}

const tasksService = new TasksService();
export default tasksService;
