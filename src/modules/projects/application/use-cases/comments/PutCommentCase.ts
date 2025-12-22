
// import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
// import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";



// export class PutCommentCase {
// 	constructor(private readonly commentRepository: CommentRepository) {}

// 	async execute(id:number , data: CommentModel): Promise<CommentModel> {
// 		return await this.commentRepository.putComment(id , data);
// 	}
// }


// use-cases/comments/PutCommentCase.ts

import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";

export class PutCommentCase {
    constructor(private readonly commentRepository: CommentRepository) {}

    async execute(id: number, data: { text: string }): Promise<CommentModel> {
        return await this.commentRepository.putComment(id, data);
    }
}