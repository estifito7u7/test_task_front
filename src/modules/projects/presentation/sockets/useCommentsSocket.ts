import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { useWebSocket } from "@/core/websocket/useWebSocket";
import { CommentModel } from "../../domain/models/CommentModel";
interface ReactionEventData {
  type: "created" | "updated" | "removed";
  reaction: { user_id: number; comment_id: number; type?: "like" | "dislike" };
}
interface UseCommentsSocketProps {
  evidenceId?: number;
  onNewComment?: (comment: CommentModel) => void;
  onUpdateComment?: (comment: CommentModel) => void;
  onDeleteComment?: (commentId: number) => void;
  onReactionChange?: (data: ReactionEventData) => void;
  onReconnect?: () => void;
}
export const useCommentsSocket = ({
  evidenceId,
  onNewComment,
  onUpdateComment,
  onDeleteComment,
  onReactionChange,
  onReconnect,
}: UseCommentsSocketProps) => {
  const access = useSelector((state: RootState) => state.auth.access);
  const [disabledEvidence, setDisabledEvidence] = useState<number>();
  const { status } = useWebSocket(
    evidenceId && disabledEvidence !== evidenceId
      ? `/ws/evidence/${evidenceId}/`
      : null,
    access,
    (data) => {
      if (data.type === "resync") {
        onReconnect?.();
        return;
      }
      if (data.type === "created" && data.comment) onNewComment?.(data.comment);
      if (data.type === "updated" && data.comment)
        onUpdateComment?.(data.comment);
      if (data.type === "deleted" && typeof data.comment_id === "number")
        onDeleteComment?.(data.comment_id);
      if (
        ["created", "updated", "removed"].includes(data.type) &&
        data.reaction
      ) {
        onReactionChange?.({
          type: data.type as ReactionEventData["type"],
          reaction: data.reaction,
        });
      }
    },
  );
  return {
    isConnected: status === "open",
    status,
    disconnect: () => setDisabledEvidence(evidenceId),
  };
};
