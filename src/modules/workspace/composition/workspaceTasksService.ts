import { WorkspaceTasksService } from "../application/services/WorkspaceTasksService";
import { TaskHttpRepository } from "../infrastructure/http/TaskHttpRepository";

const workspaceTasksService = new WorkspaceTasksService(
  new TaskHttpRepository(),
);

export default workspaceTasksService;
