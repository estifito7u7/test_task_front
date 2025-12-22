// CommentItem.tsx - COLORES ORIGINALES + TOOLPAD SPACING
import React, { useState } from "react";
import { 
  Box, 
  Typography, 
  IconButton, 
  Stack, 
  Avatar, 
  TextField, 
  Button,
  Paper,
  Collapse
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbDownAltIcon from "@mui/icons-material/ThumbDownAlt";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ReplyIcon from "@mui/icons-material/Reply";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import dayjs from "dayjs";
import CommetsService from "@/modules/projects/application/services/CommetsService";
import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import { RootState } from "@/main/store/store";
import { useSelector } from "react-redux";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";

interface Props {
  comment: CommentModel;
  evidence: EvidenceModel;
  onReply: (comment: CommentModel) => void;
  onLocalUpdate: (comment: CommentModel) => void;
  onLocalDelete: (commentId: number) => void;
  isReply?: boolean;
}

const CommentItem: React.FC<Props> = ({ 
  comment, 
  evidence, 
  onReply, 
  onLocalUpdate,
  onLocalDelete,
  isReply = false
}) => {
  const theme = useTheme();
  const user = useSelector((state: RootState) => state.auth.user);
  const isOwner = comment.user?.id === user?.id;
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);
  const [isReacting, setIsReacting] = useState(false);
  const [showReplies, setShowReplies] = useState(true);
  
  const likes = comment.likes_count || 0;
  const dislikes = comment.dislikes_count || 0;
  const userReaction = comment.user_reaction?.type;

  // TU LÓGICA ORIGINAL - SIN CAMBIOS
  const handleReact = async (type: "like" | "dislike") => {
    if (isReacting) return;
    try {
      setIsReacting(true);
      await CommetsService.postReaction({ 
        comment: comment.id, 
        type 
      });
    } catch (error) {
      console.error("Error en reacción:", error);
    } finally {
      setIsReacting(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const updatedComment = await CommetsService.putComment(comment.id!, { 
        text: editText 
      });
      onLocalUpdate(updatedComment);
      setIsEditing(false);
    } catch (error) {
      console.error("Error actualizando:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("¿Eliminar este comentario?")) return;
    try {
      await CommetsService.deleteComment(comment.id!);
      onLocalDelete(comment.id!);
    } catch (error) {
      console.error("Error eliminando:", error);
    }
  };

  return (
    <Box sx={{ pl: isReply ? 3 : 0 }}>
      <Paper 
        elevation={1} 
        sx={{ 
          p: theme.spacing(2),  // ← TOOLPAD SPACING
          mb: theme.spacing(1),  // ← TOOLPAD SPACING
          borderRadius: theme.spacing(1.5)  // ← TOOLPAD ROUNDING
        }}
      >
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Avatar 
            src={comment.user?.photo || undefined} 
            sx={{ width: 40, height: 40 }}
          >
            {!comment.user?.photo && comment.user?.first_name?.[0]}
          </Avatar>

          <Box sx={{ flexGrow: 1 }}>
            {/* Header - COLORES ORIGINALES */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {comment.user?.first_name} {comment.user?.last_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dayjs(comment.created_at).format("DD/MM/YYYY HH:mm")}
                  {isReply && <span> · Respuesta</span>}
                </Typography>
              </Box>
            </Box>

            {/* Contenido - COLORES ORIGINALES */}
            {isEditing ? (
              <Box mt={1}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  sx={{ mb: 1 }}
                />
                <Box display="flex" gap={1} justifyContent="flex-end">
                  <Button size="small" onClick={() => setIsEditing(false)}>
                    Cancelar
                  </Button>
                  <Button size="small" variant="contained" onClick={handleUpdate}>
                    Guardar
                  </Button>
                </Box>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>
                {comment.text}
              </Typography>
            )}

            {/* Acciones - COLORES ORIGINALES */}
            <Stack direction="row" spacing={1} alignItems="center">
              <IconButton size="small" onClick={() => onReply(comment)}>
                <ReplyIcon fontSize="small" />
              </IconButton>

              <IconButton 
                size="small" 
                onClick={() => handleReact("like")}
                color={userReaction === 'like' ? "primary" : "default"}  // ← ORIGINAL
              >
                <ThumbUpAltIcon fontSize="small" />
                <Typography variant="caption" sx={{ ml: 0.5 }}>
                  {likes}
                </Typography>
              </IconButton>

              <IconButton 
                size="small" 
                onClick={() => handleReact("dislike")}
                color={userReaction === 'dislike' ? "error" : "default"}  // ← ORIGINAL
              >
                <ThumbDownAltIcon fontSize="small" />
                <Typography variant="caption" sx={{ ml: 0.5 }}>
                  {dislikes}
                </Typography>
              </IconButton>

              {isOwner && !isEditing && (
                <>
                  <IconButton size="small" onClick={() => setIsEditing(true)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={handleDelete}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </>
              )}
            </Stack>
          </Box>
        </Stack>
      </Paper>

      {/* REPLIES - COLORES ORIGINALES */}
      {comment.replies && comment.replies.length > 0 && (
        <Box sx={{ pl: 3, mt: 1 }}>
          <IconButton 
            onClick={() => setShowReplies(!showReplies)}
            size="small"
          >
            <KeyboardArrowDownIcon 
              sx={{ 
                transform: showReplies ? "rotate(180deg)" : "rotate(0deg)", 
                transition: "0.2s" 
              }} 
            />
            <Typography variant="caption" sx={{ ml: 0.5 }}>
              {showReplies ? "Ocultar" : "Mostrar"} {comment.replies.length} respuestas
            </Typography>
          </IconButton>

          <Collapse in={showReplies}>
            {comment.replies.map((reply: CommentModel) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                evidence={evidence}
                onReply={onReply}
                onLocalUpdate={onLocalUpdate}
                onLocalDelete={onLocalDelete}
                isReply={true}
              />
            ))}
          </Collapse>
        </Box>
      )}
    </Box>
  );
};

export default CommentItem;