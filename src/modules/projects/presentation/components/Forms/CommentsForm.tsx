// CommentsForm.tsx - COLORES ORIGINALES + TOOLPAD SPACING
import React, { useState, useCallback } from "react";
import {
  Box,
  Button,
  Divider,
  TextField,
  Typography,
  Paper,
  IconButton,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useTheme } from "@mui/material/styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import commentsService from "@/modules/projects/application/services/CommentsService";
import { notify } from "@/core/ui/components/NotifyToast";
import { useAsync } from "@/core/hooks/useAsync";

import {
  ReactionChangeData,
  applyReactionToCommentTree,
  deleteCommentFromTree,
  insertCommentInTree,
  updateCommentInTree,
} from "../../utils/comments/commentTree";
import CommentItem from "../Items/CommentItem";
import { useCommentsSocket } from "../../sockets/useCommentsSocket";


interface Props {
  onClose: () => void;
  evidence?: EvidenceModel;
}

const CommentsForm: React.FC<Props> = ({ evidence, onClose }) => {
  const theme = useTheme();
  const [comments, setComments] = useState<CommentModel[]>([]);
  const [parentComment, setParentComment] = useState<CommentModel | null>(null);

  // TU LÓGICA ORIGINAL - SIN CAMBIOS
  const getComments = async () => {
    if (!evidence?.id) return [];
    const allComments = await commentsService.getComments(evidence.id);
    
    const commentsWithReplies = allComments
      .filter(c => !c.parent_id)
      .map(parent => ({
        ...parent,
        replies: allComments
          .filter(c => c.parent_id === parent.id)
          .map(reply => ({ ...reply, replies: [] }))
      }));
    
    return commentsWithReplies;
  };

  useAsync(
    getComments,
    (res) => setComments(res || []),
    () => false,
    [evidence?.id]
  );

  const handleNewComment = useCallback((newComment: CommentModel | undefined) => {
    if (!newComment) return;
    console.log('🆕 NUEVO COMENTARIO:', newComment);
    
    setComments((prev) => insertCommentInTree(prev, newComment));
  }, []);

  const handleUpdateComment = useCallback((updatedComment: CommentModel | undefined) => {
    if (!updatedComment) return;
    console.log('✏️ ACTUALIZADO:', updatedComment);

    setComments((prev) => updateCommentInTree(prev, updatedComment));
  }, []);

  const handleDeleteComment = useCallback((commentId: number | undefined) => {
    if (!commentId) return;
    console.log('🗑️ ELIMINADO:', commentId);
    
    setComments((prev) => deleteCommentFromTree(prev, commentId));
  }, []);

  const handleReactionChange = useCallback((data: ReactionChangeData | undefined) => {
    if (!data?.reaction) return;
    console.log('🖊️ REACCIÓN:', data);
    
    setComments((prev) => applyReactionToCommentTree(prev, data));
  }, []);

  const { isConnected } = useCommentsSocket({
    evidenceId: evidence?.id,
    onNewComment: handleNewComment,
    onUpdateComment: handleUpdateComment,
    onDeleteComment: handleDeleteComment,
    onReactionChange: handleReactionChange,
  });

  const formik = useFormik({
    initialValues: { text: "" },
    validationSchema: Yup.object({
      text: Yup.string()
        .required("El comentario no puede estar vacío")
        .min(3, "Mínimo 3 caracteres"),
    }),
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      console.log("🚀 ENVIANDO COMENTARIO:", values.text);
      setSubmitting(true);

      try {
        if (!evidence?.id) {
          notify.error("No se encontró la evidencia");
          return;
        }

        await commentsService.postComment({
          evidence_id: evidence.id,
          text: values.text,
          parent_id: parentComment?.id || undefined,
        });

        console.log("✅ COMENTARIO ENVIADO");
        resetForm();
        setParentComment(null);
        notify.success("Comentario enviado correctamente");
      } catch (error: unknown) {
        console.error("❌ POST ERROR:", error);
        notify.error("Error al enviar comentario");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Paper 
      elevation={2} 
      sx={{ 
         // ← TOOLPAD ROUNDING
        p: theme.spacing(3),             // ← TOOLPAD PADDING
        width: "100%",
        boxShadow:"none",
        border:"0px",
        background:"transparent"
      }}
    >
      {/* HEADER - COLORES ORIGINALES */}
      <Box sx={{ mb: 1, display: "flex", alignItems: "center", gap: 1 }}>
        <Typography
          variant="caption"
          color={isConnected ? "success.main" : "error.main"}  // ← ORIGINAL
        >
          {isConnected ? "🟢 En tiempo real" : "🔴 Desconectado"}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          ({comments.length})
        </Typography>
      </Box>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Comentarios
      </Typography>

      {/* MESSAGES - COLORES ORIGINALES */}
      <Box sx={{ 
        maxHeight: 400, 
        overflowY: "auto", 
        mb: theme.spacing(3),
        background:theme.palette.background.default,
        p:1,
        borderRadius:"14px"
      }}>
        {comments.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ py: theme.spacing(2) }}  // ← TOOLPAD SPACING
          >
            No hay comentarios aún. ¡Sé el primero!
          </Typography>
        ) : (
          comments.map((comment, index) => (
            <Box key={comment.id} sx={{ mb: theme.spacing(2) }} >  {/* ← TOOLPAD SPACING */}
              <CommentItem
                comment={comment}
                evidence={evidence!}
                onReply={setParentComment}
                onLocalUpdate={handleUpdateComment}
                onLocalDelete={handleDeleteComment}
              />
              {index < comments.length - 1 && <Divider sx={{ my: theme.spacing(1) }} />}
            </Box>
          ))
        )}
      </Box>

      {/* REPLY INDICATOR - COLORES ORIGINALES */}
      {parentComment && (
        <Box
          sx={{
            mb: theme.spacing(2),  // ← TOOLPAD SPACING
            p: theme.spacing(1.5),
            borderRadius: theme.spacing(2),  // ← TOOLPAD ROUNDING
            backgroundColor: "action.hover",
            display:"flex",
            justifyContent:"space-between",
            alignItems:"center",
          }}
        >
          <Typography variant="body2" color="primary">
            Respondiendo a{" "}
            <b>
              {parentComment.user?.first_name} {parentComment.user?.last_name}
            </b>
          </Typography>
          <Typography
            variant="caption"
            color="error"
            sx={{ cursor: "pointer", float: "right" }}
            onClick={() => setParentComment(null)}
          >
            Cancelar
          </Typography>
        </Box>
      )}

      {/* FORM - COLORES ORIGINALES + SEND ICON */}
      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: theme.spacing(2) }}  // ← TOOLPAD SPACING
      >
        <Box sx={{ display: "flex", gap: 1 }}>  {/* ← NUEVO: INPUT + ICON */}
          <TextField
            fullWidth
            multiline
            minRows={3}
            id="text"
            name="text"
            placeholder="Escribe tu comentario..."
            value={formik.values.text}
            onChange={formik.handleChange}
            error={formik.touched.text && Boolean(formik.errors.text)}
            helperText={formik.touched.text && formik.errors.text}
            disabled={formik.isSubmitting}
            sx={{ 
              "& .MuiOutlinedInput-root": { 
                borderRadius: theme.spacing(1)  // ← TOOLPAD ROUNDING
              }
            }}
          />
          <IconButton 
            type="submit" 
            disabled={
              formik.isSubmitting ||
              !formik.isValid ||
              !formik.values.text.trim()
            }
            sx={{ 
              bgcolor: "primary.main", 
              color: "white",
              "&:hover": { bgcolor: "primary.dark" },
              borderRadius: theme.spacing(1)
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 ,mt:5 }}>
          <Button
            onClick={onClose}
            color="secondary"
            variant="outlined"
            disabled={formik.isSubmitting}
          >
            Cerrar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              formik.isSubmitting ||
              !formik.isValid ||
              !formik.values.text.trim()
            }
          >
            {formik.isSubmitting ? "Enviando..." : "Enviar comentario"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default CommentsForm;
