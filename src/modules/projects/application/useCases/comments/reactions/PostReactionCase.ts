import { ReactionModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

// export class PostReactionCase {
// 	constructor(private readonly commentRepository: CommentRepository) {}

// 	async execute(data: ReactionModel): Promise<ReactionModel> {
// 		return await this.commentRepository.postReaction(data);
// 	}
// }

// application/useCases/comments/reactions/PostReactionCase.ts

export class PostReactionCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  async execute(data: {
    comment: number;
    type: "like" | "dislike";
  }): Promise<any> {
    return await this.commentRepository.postReaction(data);
  }
}
