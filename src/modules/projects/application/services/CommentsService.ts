
// import { AxiosResponse } from "axios";
// import { CommentsHttpRepository } from "../../infrastructure/http/CommentHttpRepository";
// import { GetCommentsCase } from "../use-cases/comments/GetCommentsCase";
// import { PostCommentCase } from "../use-cases/comments/PostCommentCase";
// import { DeleteCommentCase } from "../use-cases/comments/DeleteCommentCase";
// import { PutCommentCase } from "../use-cases/comments/PutCommentCase";
// import { CommentModel, ReactionModel } from "../../domain/models/CommentModel";
// import { GetReactionsCase } from "../use-cases/comments/Reactions/GetReactionsCase";
// import { PostReactionCase } from "../use-cases/comments/Reactions/PostReactionCase";
// import { PutReactionCase } from "../use-cases/comments/Reactions/PutReactionCase";
// import { DeleteReactionCase } from "../use-cases/comments/Reactions/DeleteReactionCase";
// class CommentsService {
//     private commentsHttpRepository: CommentsHttpRepository;
//     private getCommentsCase: GetCommentsCase;
//     private postCommentCase: PostCommentCase;
//     private putCommentCase: PutCommentCase;
//     private deleteCommentCase: DeleteCommentCase;
//     private getReactionsCase: GetReactionsCase;
//     private postReactionCase: PostReactionCase;
//     private putReactionCase: PutReactionCase;
//     private deleteReactionCase: DeleteReactionCase;
//     constructor() {
//         this.commentsHttpRepository = new CommentsHttpRepository();
//         this.getCommentsCase = new GetCommentsCase(this.commentsHttpRepository);
//         this.postCommentCase = new PostCommentCase(this.commentsHttpRepository);
//         this.putCommentCase = new PutCommentCase(this.commentsHttpRepository);
//         this.deleteCommentCase = new DeleteCommentCase(this.commentsHttpRepository);
//         this.getReactionsCase = new GetReactionsCase(this.commentsHttpRepository);
//         this.postReactionCase = new PostReactionCase(this.commentsHttpRepository);
//         this.putReactionCase = new PutReactionCase(this.commentsHttpRepository);
//         this.deleteReactionCase = new DeleteReactionCase(this.commentsHttpRepository);
//     }

//     async getComments(id:number): Promise<CommentModel[]> {
//         const result = await this.getCommentsCase.execute(id);
//         return result;
//     }

//     async postComment(data:CommentModel): Promise<CommentModel> {
//         const result = await this.postCommentCase.execute(data);
//         return result;
//     }

//     async putComment(id:number , data:CommentModel): Promise<CommentModel> {
//         const result = await this.putCommentCase.execute(id ,data);
//         return result;
//     }

//     async deleteComment(data:number): Promise<AxiosResponse> {
//         const result = await this.deleteCommentCase.execute(data);
//         return result;
//     }

//     async getReactions(): Promise<ReactionModel[]> {
//         const result = await this.getReactionsCase.execute();
//         return result;
//     }

//     async postReaction(data:ReactionModel): Promise<ReactionModel> {
//         const result = await this.postReactionCase.execute(data);
//         return result;
//     }

//     async putReaction(data:ReactionModel): Promise<ReactionModel> {
//         const result = await this.putReactionCase.execute(data);
//         return result;
//     }

//     async deleteReaction(data:number): Promise<AxiosResponse> {
//         const result = await this.deleteReactionCase.execute(data);
//         return result;
//     }
    
    
// }

// const commentsService = new CommentsService();
// export default commentsService;





// application/services/CommentsService.ts
import { AxiosResponse } from "axios";
import { CommentsHttpRepository } from "../../infrastructure/http/CommentHttpRepository";
import { GetCommentsCase } from "../use-cases/comments/GetCommentsCase";
import { PostCommentCase } from "../use-cases/comments/PostCommentCase";
import { DeleteCommentCase } from "../use-cases/comments/DeleteCommentCase";
import { PutCommentCase } from "../use-cases/comments/PutCommentCase";
import { CommentModel } from "../../domain/models/CommentModel";
import { PostReactionCase } from "../use-cases/comments/Reactions/PostReactionCase";

class CommentsService {
    private commentsHttpRepository: CommentsHttpRepository;
    private getCommentsCase: GetCommentsCase;
    private postCommentCase: PostCommentCase;
    private putCommentCase: PutCommentCase;
    private deleteCommentCase: DeleteCommentCase;
    private postReactionCase: PostReactionCase;

    constructor() {
        this.commentsHttpRepository = new CommentsHttpRepository();
        this.getCommentsCase = new GetCommentsCase(this.commentsHttpRepository);
        this.postCommentCase = new PostCommentCase(this.commentsHttpRepository);
        this.putCommentCase = new PutCommentCase(this.commentsHttpRepository);
        this.deleteCommentCase = new DeleteCommentCase(this.commentsHttpRepository);
        this.postReactionCase = new PostReactionCase(this.commentsHttpRepository);
    }

    // COMENTARIOS
    async getComments(id: number): Promise<CommentModel[]> {
        return await this.getCommentsCase.execute(id);
    }

    // ✅ NUEVO: Replies
    async getCommentsReplies(parentId: number): Promise<CommentModel[]> {
        return await this.getCommentsCase.executeReplies(parentId);
    }

    async postComment(data: { evidence_id: number; text: string; parent_id?: number }): Promise<CommentModel> {
        return await this.postCommentCase.execute(data);
    }

    async putComment(id: number, data: { text: string }): Promise<CommentModel> {
        return await this.putCommentCase.execute(id, data);
    }

    async deleteComment(data: number): Promise<AxiosResponse> {
        return await this.deleteCommentCase.execute(data);
    }

    // REACCIONES
    async postReaction(data: { comment: number; type: "like" | "dislike" }): Promise<unknown> {
        return await this.postReactionCase.execute(data);
    }
}

const commentsService = new CommentsService();
export default commentsService;
