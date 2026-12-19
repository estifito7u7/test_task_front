import { TasksService } from "../application/services/TasksService";
import { TaskHttpRepository } from "../infrastructure/http/TaskHttpRepository";

const tasksService = new TasksService(new TaskHttpRepository());

export default tasksService;
