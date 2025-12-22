// import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
// import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";



// export class PostCommentCase {
// 	constructor(private readonly commentRepository: CommentRepository) {}

// 	async execute(data: CommentModel): Promise<CommentModel> {
// 		return await this.commentRepository.postComment(data);
// 	}
// }

// use-cases/comments/PostCommentCase.ts
import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";


export class PostCommentCase {
    constructor(private readonly commentRepository: CommentRepository) {}

    async execute(data: { evidence_id: number; text: string; parent_id?: number }): Promise<CommentModel> {
        return await this.commentRepository.postComment(data);
    }
}