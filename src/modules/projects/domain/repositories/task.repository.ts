import { AxiosResponse } from "axios";
import { TaskModel } from "../models/TaskModel";
import { TaskMoveProjectModel } from "../models/TaskMoveProjectModel";
import { TaskHistoryModel } from "../models/TaskHistoryModel";


export interface TaskRepository {
	getTasks(): Promise<TaskModel[]>;
	postTask(data: TaskModel): Promise<TaskModel>;
	postTaskDuplicate(data: number): Promise<AxiosResponse>;
	postMoveTaskProject(id: number , data:TaskMoveProjectModel): Promise<AxiosResponse>;
	putTask(data: TaskModel): Promise<TaskModel>;
	deleteTask(data: number): Promise<AxiosResponse>;
	getTaskHistory(data: number): Promise<TaskHistoryModel[]>;
	patchTaskToggleEvidence(id: number , state:boolean): Promise<AxiosResponse>;
}
