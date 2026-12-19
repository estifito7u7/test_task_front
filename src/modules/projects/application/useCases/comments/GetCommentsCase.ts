import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class GetCommentsCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  async execute(id: number): Promise<CommentModel[]> {
    return await this.commentRepository.getComments(id);
  }

  async executeReplies(parentId: number): Promise<CommentModel[]> {
    return await this.commentRepository.getCommentsReplies(parentId);
  }
}
