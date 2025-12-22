// useCommentsSocket.ts - FIX DELETE
import { useEffect, useRef, useCallback, useState } from "react";
import { CommentModel } from "../../domain/models/CommentModel";

interface WebSocketMessage {
  type: "connection_confirmed" | "created" | "updated" | "deleted";
  comment?: CommentModel;
  comment_id?: number;
  evidence_id?: string;
}

interface ReactionMessage {
  type: "created" | "updated" | "removed";
  reaction: {
    user_id: number;
    comment_id: number;
    type?: "like" | "dislike";
  };
}

interface UseCommentsSocketProps {
  evidenceId?: number;
  onNewComment?: (comment: CommentModel) => void;
  onUpdateComment?: (comment: CommentModel) => void;
  onDeleteComment?: (commentId: number) => void;
  onReactionChange?: (data: { type: string, reaction: any }) => void; 
}

export const useCommentsSocket = ({
  evidenceId,
  onNewComment,
  onUpdateComment,
  onDeleteComment,
  onReactionChange,
}: UseCommentsSocketProps) => {
  const ws = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnects = 3;
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (!evidenceId) return;

    const wsUrl = `ws://localhost:8000/ws/evidence/${evidenceId}/`;

    console.log('🚀 CONECTANDO WS 8000:', wsUrl);

    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }

    ws.current = new WebSocket(wsUrl);
    reconnectAttempts.current = 0;
    setIsConnected(false);

    ws.current.onopen = () => {
      console.log('✅ WebSocket CONECTADO 8000 - Evidence:', evidenceId);
      setIsConnected(true);
      reconnectAttempts.current = 0;
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('📨 MENSAJE RECIBIDO:', data);

   switch (data.type) {
    case "connection_confirmed":
      console.log('🔗 Conectado Evidence', data.evidence_id);
      setIsConnected(true);
      break;
      
    case "created":
    case "updated":
      // 🔥 COMMENT: Solo si tiene 'comment'
      if (data.comment) {
        console.log('📝 COMMENT EVENT:', data.type);
        onNewComment?.(data.comment);
        onUpdateComment?.(data.comment);
      } 
      // 🔥 REACTION: Si tiene 'reaction'
      else if (data.reaction) {
        console.log('🖊️ REACTION EVENT:', data);
        onReactionChange?.({ 
          type: data.type, 
          reaction: data.reaction 
        });
      }
      break;
      
    case "deleted":
      onDeleteComment?.(data.comment_id);
      break;
      
    case "removed":
      // 🔥 REACTION REMOVED
      if (data.reaction) {
        console.log('🖊️ REACTION REMOVED:', data);
        onReactionChange?.({ 
          type: "removed", 
          reaction: data.reaction 
        });
      }
      break;
  }
  }

  ws.current.onclose = (event) => {
      console.log('🔌 WebSocket CERRADO:', event.code);
      setIsConnected(false);

      if (event.code === 1000) return;

      if (reconnectAttempts.current < maxReconnects) {
        const delay = 2000 * (reconnectAttempts.current + 1);
        console.log(`🔄 RECONECTANDO en ${delay}ms... (${reconnectAttempts.current + 1}/${maxReconnects})`);
        reconnectAttempts.current++;
        setTimeout(connect, delay);
      }
    };

    ws.current.onerror = (error) => {
      console.error('❌ ERROR WebSocket 8000:', error);
      setIsConnected(false);
    };
  }, [evidenceId, onNewComment, onUpdateComment, onDeleteComment]);

  useEffect(() => {
    if (!evidenceId) return;

    connect();

    return () => {
      console.log('🔌 CERRANDO WS MANUAL');
      setIsConnected(false);
      if (ws.current) {
        ws.current.close(1000, 'Manual');
        ws.current = null;
      }
    };
  }, [connect]);

  return {
    isConnected,
    disconnect: () => ws.current?.close(1000, 'Manual'),
  };
};