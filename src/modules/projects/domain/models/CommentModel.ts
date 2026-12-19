import { UserModel } from "@/modules/authentification/domain/models/UserModel";

export type ReactionModel = {
  id?: number;
  type?: "like" | "dislike";
  user?: { id: number };
  user_id?: number;
  comment?: number;
  comment_id?: number;
};

export type CommentModel = {
  id: number;
  evidence_id: number;
  user: UserModel;
  text: string;
  parent?: number | null;
  parent_id?: number | null;
  image_url?: string | null;
  created_at: string;
  updated_at: string;
  replies?: CommentModel[];
  reactions?: ReactionModel[];
  replies_count?: number;
  likes_count?: number;
  dislikes_count?: number;
  user_reaction?: {
    type: "like" | "dislike" | null;
  };
};

export type CreateCommentInput = {
  evidence_id: number;
  text: string;
  parent_id?: number;
  image?: File;
};
