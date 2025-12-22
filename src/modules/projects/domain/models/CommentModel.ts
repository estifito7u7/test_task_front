// @/modules/projects/domain/models/CommentModel.ts
import { UserModel } from "@/modules/authentification/domain/models/UserModel";

export type ReactionModel = {
  id?: number;
  type?: "like" | "dislike";
  user?: { id: number };           // ✅ ID del usuario (no string)
  user_id?: number;               // ✅ Para WebSocket
  comment?: number;
  comment_id?: number;            // ✅ Para WebSocket
};

export type CommentModel = {
  // ✅ Campos básicos
  id: number;
  evidence_id: number;
  user: UserModel;
  text: string;
  parent?: number | null;
  
  // ✅ Campos de fecha (obligatorios)
  created_at: string;
  updated_at: string;
  
  // ✅ ARRAYS (opcionales - lazy loading)
  replies?: CommentModel[];
  reactions?: ReactionModel[];
  
  // 🔥 CAMPOS OPTIMIZADOS DEL BACKEND (ESENCIALES)
  parent_id?: number;             // Para replies
  replies_count?: number;         // Conteo de replies
  likes_count?: number;           // Conteo de likes
  dislikes_count?: number;        // Conteo de dislikes
  user_reaction?: {               // Reacción del usuario actual
    type: "like" | "dislike" | null;
  };
};