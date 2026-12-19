import { ReactionModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class GetReactionsCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  async execute(): Promise<ReactionModel[]> {
    return await this.commentRepository.getReactions();
  }
}
