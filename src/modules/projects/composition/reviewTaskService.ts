import { ReviewTaskService } from "../application/services/ReviewTaskService";
import { ReviewTasksHttpRepository } from "../infrastructure/http/ReviewTaskHttpRepository";

const reviewTaskService = new ReviewTaskService(
  new ReviewTasksHttpRepository(),
);

export default reviewTaskService;
