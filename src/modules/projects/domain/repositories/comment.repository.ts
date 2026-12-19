import {
  CommentModel,
  CreateCommentInput,
  ReactionModel,
} from "../models/CommentModel";

export interface CommentRepository {
  getComments(id: number): Promise<CommentModel[]>;
  getCommentsReplies(parentId: number): Promise<CommentModel[]>;
  postComment(data: CreateCommentInput): Promise<CommentModel>;
  putComment(id: number, data: { text: string }): Promise<CommentModel>;
  deleteComment(data: number): Promise<void>;
  getReactions(): Promise<ReactionModel[]>;
  postReaction(data: {
    comment: number;
    type: "like" | "dislike";
  }): Promise<unknown>;
}
