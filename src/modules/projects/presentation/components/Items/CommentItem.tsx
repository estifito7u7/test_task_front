import React, { useState } from "react";
import {
  Box,
  Button,
  Collapse,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ReplyOutlinedIcon from "@mui/icons-material/ReplyOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";
import { notify } from "@/core/ui/components/NotifyToast";
import CommentsService from "@/modules/projects/composition/commentsService";
import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import { RootState } from "@/main/store/store";
import { useSelector } from "react-redux";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { formatDateTimeCR } from "@/core/utils/dateTime";

interface Props {
  comment: CommentModel;
  evidence: EvidenceModel;
  onReply: (comment: CommentModel) => void;
  onLocalUpdate: (comment: CommentModel) => void;
  onLocalDelete: (commentId: number) => void;
  depth?: number;
}

const CommentImage = ({ comment }: { comment: CommentModel }) => {
  const source = useProtectedImage(comment.image_url);
  if (!comment.image_url) return null;

  return (
    <Box sx={{ mt: comment.text?.trim() ? 1 : 0.75 }}>
      {source ? (
        <Box
          component="a"
          href={source}
          target="_blank"
          rel="noreferrer"
          aria-label="Abrir imagen adjunta en tamaño completo"
          sx={{ display: "inline-block", maxWidth: "100%", lineHeight: 0 }}
        >
          <Box
            component="img"
            src={source}
            alt={`Imagen adjunta de ${comment.user?.first_name || "un integrante del equipo"}`}
            sx={{
              display: "block",
              width: "auto",
              maxWidth: "min(100%, 480px)",
              maxHeight: 280,
              objectFit: "contain",
              borderRadius: 1.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.default",
            }}
          />
        </Box>
      ) : (
        <Typography variant="caption" color="text.secondary" role="status">
          Cargando imagen…
        </Typography>
      )}
    </Box>
  );
};

const CommentItem: React.FC<Props> = ({
  comment,
  evidence,
  onReply,
  onLocalUpdate,
  onLocalDelete,
  depth = 0,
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
  const replies = comment.replies || [];
  const replyCount = Math.max(comment.replies_count || 0, replies.length);
  const replyRegionId = `comment-${comment.id}-replies`;
  const indent = depth === 1 ? 1 : depth === 2 ? 0.5 : 0;

  const handleReact = async (type: "like" | "dislike") => {
    if (isReacting) return;
    try {
      setIsReacting(true);
      await CommentsService.postReaction({ comment: comment.id, type });
    } catch {
      notify.error("No se pudo guardar la reacción.");
    } finally {
      setIsReacting(false);
    }
  };

  const handleUpdate = async () => {
    const trimmed = editText.trim();
    if (!trimmed && !comment.image_url) {
      notify.error("El comentario no puede quedar vacío.");
      return;
    }
    try {
      const updatedComment = await CommentsService.putComment(comment.id, {
        text: trimmed,
      });
      onLocalUpdate(updatedComment);
      setIsEditing(false);
    } catch {
      notify.error("No se pudo actualizar el comentario.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("¿Eliminar este comentario?")) return;
    try {
      await CommentsService.deleteComment(comment.id);
      onLocalDelete(comment.id);
    } catch {
      notify.error("No se pudo eliminar el comentario.");
    }
  };

  const author =
    `${comment.user?.first_name || ""} ${comment.user?.last_name || ""}`.trim() ||
    "Integrante del equipo";

  return (
    <Box
      sx={{
        ml: indent,
        pl: indent,
        borderLeft: depth > 0 && depth <= 2 ? "2px solid" : "none",
        borderColor: "divider",
      }}
    >
      <Paper
        component="article"
        aria-label={`${depth > 0 ? "Respuesta" : "Comentario"} de ${author}`}
        elevation={0}
        sx={{
          p: { xs: 1.1, sm: 1.25 },
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor:
            depth > 0
              ? alpha(theme.palette.background.paper, 0.72)
              : "background.paper",
        }}
      >
        <Stack direction="row" spacing={1.1} alignItems="flex-start">
          <ProtectedAvatar
            source={comment.user?.photo}
            sx={{ width: 32, height: 32, fontSize: 13, flexShrink: 0 }}
          >
            {!comment.user?.photo && comment.user?.first_name?.[0]}
          </ProtectedAvatar>

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                flexWrap: "wrap",
                columnGap: 0.75,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, lineHeight: 1.3 }}
              >
                {author}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ lineHeight: 1.3 }}
              >
                {formatDateTimeCR(comment.created_at)}
                {depth > 0 ? " · Respuesta" : ""}
              </Typography>
            </Box>

            {isEditing ? (
              <Box sx={{ mt: 1 }}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  maxRows={5}
                  size="small"
                  value={editText}
                  onChange={(event) => setEditText(event.target.value)}
                  inputProps={{
                    maxLength: 5000,
                    "aria-label": "Editar comentario",
                  }}
                />
                <Box
                  sx={{
                    mt: 0.75,
                    display: "flex",
                    gap: 0.75,
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    size="small"
                    color="inherit"
                    onClick={() => {
                      setEditText(comment.text);
                      setIsEditing(false);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={handleUpdate}
                  >
                    Guardar
                  </Button>
                </Box>
              </Box>
            ) : (
              <>
                {comment.text?.trim() && (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.7,
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      lineHeight: 1.55,
                    }}
                  >
                    {comment.text}
                  </Typography>
                )}
                <CommentImage comment={comment} />
              </>
            )}

            <Stack
              direction="row"
              spacing={0.25}
              alignItems="center"
              flexWrap="wrap"
              sx={{ mt: 0.65, ml: -0.5 }}
            >
              <IconButton
                size="small"
                onClick={() => onReply(comment)}
                aria-label={`Responder a ${author}`}
              >
                <ReplyOutlinedIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => void handleReact("like")}
                color={userReaction === "like" ? "primary" : "default"}
                disabled={isReacting}
                aria-label={`Me gusta. ${likes} reacciones`}
                aria-pressed={userReaction === "like"}
              >
                <ThumbUpAltOutlinedIcon fontSize="small" />
                <Typography variant="caption" sx={{ ml: 0.35 }}>
                  {likes}
                </Typography>
              </IconButton>
              <IconButton
                size="small"
                onClick={() => void handleReact("dislike")}
                color={userReaction === "dislike" ? "error" : "default"}
                disabled={isReacting}
                aria-label={`No me gusta. ${dislikes} reacciones`}
                aria-pressed={userReaction === "dislike"}
              >
                <ThumbDownAltOutlinedIcon fontSize="small" />
                <Typography variant="caption" sx={{ ml: 0.35 }}>
                  {dislikes}
                </Typography>
              </IconButton>

              {isOwner && !isEditing && (
                <>
                  <IconButton
                    size="small"
                    onClick={() => setIsEditing(true)}
                    aria-label="Editar comentario"
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => void handleDelete()}
                    aria-label="Eliminar comentario"
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </>
              )}
            </Stack>
          </Box>
        </Stack>
      </Paper>

      {replyCount > 0 && (
        <Box sx={{ mt: 0.4 }}>
          <Button
            size="small"
            color="inherit"
            onClick={() => setShowReplies((visible) => !visible)}
            aria-expanded={showReplies}
            aria-controls={replyRegionId}
            startIcon={
              <KeyboardArrowDownIcon
                sx={{
                  transform: showReplies ? "rotate(180deg)" : "none",
                  transition: "transform 160ms ease",
                }}
              />
            }
            sx={{ px: 0.75, color: "text.secondary", fontSize: 11 }}
          >
            {showReplies ? "Ocultar" : "Mostrar"} {replyCount}{" "}
            {replyCount === 1 ? "respuesta" : "respuestas"}
          </Button>
          <Collapse in={showReplies} unmountOnExit>
            <Stack id={replyRegionId} spacing={0.75} sx={{ mt: 0.35 }}>
              {replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  evidence={evidence}
                  onReply={onReply}
                  onLocalUpdate={onLocalUpdate}
                  onLocalDelete={onLocalDelete}
                  depth={depth + 1}
                />
              ))}
            </Stack>
          </Collapse>
        </Box>
      )}
    </Box>
  );
};

export default CommentItem;
