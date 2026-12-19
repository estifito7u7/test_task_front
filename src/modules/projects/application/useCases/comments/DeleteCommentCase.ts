import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class DeleteCommentCase {
  constructor(private readonly CommentRepository: CommentRepository) {}

  async execute(data: number): Promise<void> {
    return await this.CommentRepository.deleteComment(data);
  }
}
