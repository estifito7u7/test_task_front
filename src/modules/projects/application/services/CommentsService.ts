// import { AxiosResponse } from "axios";
// import { CommentsHttpRepository } from "../../infrastructure/http/CommentHttpRepository";
// import { GetCommentsCase } from "../useCases/comments/GetCommentsCase";
// import { PostCommentCase } from "../useCases/comments/PostCommentCase";
// import { DeleteCommentCase } from "../useCases/comments/DeleteCommentCase";
// import { PutCommentCase } from "../useCases/comments/PutCommentCase";
// import { CommentModel, ReactionModel } from "../../domain/models/CommentModel";
// import { GetReactionsCase } from "../useCases/comments/reactions/GetReactionsCase";
// import { PostReactionCase } from "../useCases/comments/reactions/PostReactionCase";
// import { PutReactionCase } from "../useCases/comments/reactions/PutReactionCase";
// import { DeleteReactionCase } from "../useCases/comments/reactions/DeleteReactionCase";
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
//         this.commentsHttpRepository = repository;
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

//     async deleteComment(data:number): Promise<void> {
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

//     async deleteReaction(data:number): Promise<void> {
//         const result = await this.deleteReactionCase.execute(data);
//         return result;
//     }

// }

// const commentsService = new CommentsService();
// export default commentsService;

// application/services/CommentsService.ts
import type { CommentRepository } from "../../domain/repositories/comment.repository";
import { GetCommentsCase } from "../useCases/comments/GetCommentsCase";
import { PostCommentCase } from "../useCases/comments/PostCommentCase";
import { DeleteCommentCase } from "../useCases/comments/DeleteCommentCase";
import { PutCommentCase } from "../useCases/comments/PutCommentCase";
import {
  CommentModel,
  CreateCommentInput,
} from "../../domain/models/CommentModel";
import { PostReactionCase } from "../useCases/comments/reactions/PostReactionCase";

export class CommentsService {
  private commentsHttpRepository: CommentRepository;
  private getCommentsCase: GetCommentsCase;
  private postCommentCase: PostCommentCase;
  private putCommentCase: PutCommentCase;
  private deleteCommentCase: DeleteCommentCase;
  private postReactionCase: PostReactionCase;

  constructor(repository: CommentRepository) {
    this.commentsHttpRepository = repository;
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

  async getCommentsReplies(parentId: number): Promise<CommentModel[]> {
    return await this.getCommentsCase.executeReplies(parentId);
  }

  async postComment(data: CreateCommentInput): Promise<CommentModel> {
    return await this.postCommentCase.execute(data);
  }

  async putComment(id: number, data: { text: string }): Promise<CommentModel> {
    return await this.putCommentCase.execute(id, data);
  }

  async deleteComment(data: number): Promise<void> {
    return await this.deleteCommentCase.execute(data);
  }

  // REACCIONES
  async postReaction(data: {
    comment: number;
    type: "like" | "dislike";
  }): Promise<unknown> {
    return await this.postReactionCase.execute(data);
  }
}
