import { CommentsService } from "../application/services/CommentsService";
import { CommentsHttpRepository } from "../infrastructure/http/CommentHttpRepository";

const commentsService = new CommentsService(new CommentsHttpRepository());

export default commentsService;
