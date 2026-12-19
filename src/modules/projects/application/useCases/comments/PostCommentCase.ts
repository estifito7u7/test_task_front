// import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
// import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

// export class PostCommentCase {
// 	constructor(private readonly commentRepository: CommentRepository) {}

// 	async execute(data: CommentModel): Promise<CommentModel> {
// 		return await this.commentRepository.postComment(data);
// 	}
// }

// application/useCases/comments/PostCommentCase.ts
import {
  CommentModel,
  CreateCommentInput,
} from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class PostCommentCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  async execute(data: CreateCommentInput): Promise<CommentModel> {
    return await this.commentRepository.postComment(data);
  }
}
