import { ReactionModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class PutReactionCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  async execute(data: ReactionModel): Promise<ReactionModel> {
    return await this.commentRepository.putReaction(data);
  }
}
