import { WorkspaceProjectsService } from "../application/services/WorkspaceProjectsService";
import { WorkspaceProjectHttpRepository } from "../infrastructure/http/WorkspaceProjectHttpRepository";

const workspaceProjectsService = new WorkspaceProjectsService(
  new WorkspaceProjectHttpRepository(),
);

export default workspaceProjectsService;
