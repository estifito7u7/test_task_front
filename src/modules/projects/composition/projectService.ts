import { ProjectService } from "../application/services/ProjectService";
import { ProjectHttpRepository } from "../infrastructure/http/ProjectHttpRepository";

const projectService = new ProjectService(new ProjectHttpRepository());

export default projectService;
