// import { AxiosResponse } from "axios";
// import { CommentModel, ReactionModel } from "../models/CommentModel";


// export interface CommentRepository {
// 	getComments(id:number): Promise<CommentModel[]>;
// 	postComment(data: CommentModel): Promise<CommentModel>;
// 	putComment(id:number , data: CommentModel): Promise<CommentModel>;
// 	deleteComment(data: number): Promise<AxiosResponse>;
// 	getReactions(): Promise<ReactionModel[]>;
// 	postReaction(data: ReactionModel): Promise<ReactionModel>;
// 	putReaction(data: ReactionModel): Promise<ReactionModel>;
// 	deleteReaction(data: number): Promise<AxiosResponse>;
// }






// domain/repositories/comment.repository.ts
import { AxiosResponse } from "axios";
import { CommentModel, ReactionModel } from "../models/CommentModel";

export interface CommentRepository {
    // COMENTARIOS
    getComments(id: number): Promise<CommentModel[]>;
    getCommentsReplies(parentId: number): Promise<CommentModel[]>;  // ✅ NUEVO
    postComment(data: { evidence_id: number; text: string; parent_id?: number }): Promise<CommentModel>;
    putComment(id: number, data: { text: string }): Promise<CommentModel>;
    deleteComment(data: number): Promise<AxiosResponse>;

    // REACCIONES
    getReactions(): Promise<ReactionModel[]>;
    postReaction(data: { comment: number; type: "like" | "dislike" }): Promise<any>;
}