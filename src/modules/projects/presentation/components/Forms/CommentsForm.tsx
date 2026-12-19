import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { useFormik } from "formik";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { CommentModel } from "@/modules/projects/domain/models/CommentModel";
import commentsService from "@/modules/projects/composition/commentsService";
import { notify } from "@/core/ui/components/NotifyToast";
import { taskNestedFormSx } from "./taskNestedFormStyles";
import {
  ReactionChangeData,
  applyReactionToCommentTree,
  countCommentTree,
  deleteCommentFromTree,
  hydrateCommentThreads,
  insertCommentInTree,
  updateCommentInTree,
} from "../../utils/comments/commentTree";
import CommentItem from "../items/CommentItem";
import { useCommentsSocket } from "../../sockets/useCommentsSocket";
import {
  IMAGE_FILE_ACCEPT,
  MAX_IMAGE_UPLOAD_BYTES,
  validateImageUpload,
} from "@/core/utils/imageUploadValidation";

interface Props {
  onClose: () => void;
  onRefresh?: () => void;
  onCommentCountChange?: (count: number) => void;
  evidence?: EvidenceModel;
}

const MAX_COMMENT_IMAGE_BYTES = MAX_IMAGE_UPLOAD_BYTES;
const COMMENT_IMAGE_ACCEPT = IMAGE_FILE_ACCEPT;

const uploadErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error))
    return "No se pudo enviar el comentario. Inténtalo de nuevo.";
  if (error.response?.status === 413)
    return "La imagen supera el tamaño permitido de 5 MiB.";

  const data = error.response?.data;
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const fieldError = record.image ?? record.text ?? record.detail;
    if (Array.isArray(fieldError) && fieldError.length > 0) {
      return String(fieldError[0]);
    }
    if (typeof fieldError === "string" && fieldError.trim()) return fieldError;
  }

  return "No se pudo enviar el comentario. Revisa la imagen y vuelve a intentarlo.";
};

const CommentsForm: React.FC<Props> = ({
  evidence,
  onClose,
  onCommentCountChange,
}) => {
  const theme = useTheme();
  const inputId = `comment-image-${useId().replace(/:/g, "")}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [comments, setComments] = useState<CommentModel[]>([]);
  const [parentComment, setParentComment] = useState<CommentModel | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const getComments = useCallback(async () => {
    if (!evidence?.id) return [];
    const roots = await commentsService.getComments(evidence.id);
    return hydrateCommentThreads(roots, (commentId) =>
      commentsService.getCommentsReplies(commentId),
    );
  }, [evidence?.id]);

  const refreshComments = useCallback(async () => {
    try {
      const loaded = await getComments();
      setComments(loaded);
    } catch {
      notify.error("No se pudieron cargar los comentarios.");
    } finally {
      setIsLoading(false);
    }
  }, [getComments]);

  useEffect(() => {
    setIsLoading(true);
    void refreshComments();
  }, [refreshComments]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleNewComment = useCallback(
    (newComment: CommentModel | undefined) => {
      if (!newComment) return;
      setComments((previous) => insertCommentInTree(previous, newComment));
    },
    [],
  );

  const handleUpdateComment = useCallback(
    (updatedComment: CommentModel | undefined) => {
      if (!updatedComment) return;
      setComments((previous) => updateCommentInTree(previous, updatedComment));
    },
    [],
  );

  const handleDeleteComment = useCallback((commentId: number | undefined) => {
    if (!commentId) return;
    setComments((previous) => deleteCommentFromTree(previous, commentId));
  }, []);

  const handleReactionChange = useCallback(
    (data: ReactionChangeData | undefined) => {
      if (!data?.reaction) return;
      setComments((previous) => applyReactionToCommentTree(previous, data));
    },
    [],
  );

  const { isConnected } = useCommentsSocket({
    evidenceId: evidence?.id,
    onNewComment: handleNewComment,
    onUpdateComment: handleUpdateComment,
    onDeleteComment: handleDeleteComment,
    onReactionChange: handleReactionChange,
    onReconnect: () => void refreshComments(),
  });

  const formik = useFormik({
    initialValues: { text: "" },
    validateOnMount: true,
    validate: (values) => {
      const errors: { text?: string } = {};
      const text = values.text.trim();
      if (!text && !imageFile) {
        errors.text = "Escribe un comentario o adjunta una imagen.";
      } else if (text && text.length < 3) {
        errors.text = "Escribe al menos 3 caracteres o envía solo la imagen.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      if (!evidence?.id) {
        notify.error("No se encontró la evidencia.");
        return;
      }
      if (imageFile && imageFile.size > MAX_COMMENT_IMAGE_BYTES) {
        setImageError("La imagen supera el tamaño permitido de 5 MiB.");
        return;
      }

      setSubmitting(true);
      setImageError("");
      try {
        const created = await commentsService.postComment({
          evidence_id: evidence.id,
          text: values.text,
          parent_id: parentComment?.id,
          image: imageFile || undefined,
        });
        handleNewComment(created);
        resetForm();
        setImageFile(null);
        setParentComment(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        notify.success(
          parentComment ? "Respuesta enviada." : "Comentario enviado.",
        );
      } catch (error: unknown) {
        const message = uploadErrorMessage(error);
        setImageError(message);
        notify.error(message);
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    void formik.validateForm();
    // La presencia del archivo forma parte de la validación del compositor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageFile]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const validationError = validateImageUpload(file);
    if (validationError) {
      setImageError(validationError);
      return;
    }
    setImageError("");
    setImageFile(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImageError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const totalComments = countCommentTree(comments);
  useEffect(() => {
    if (!isLoading) onCommentCountChange?.(totalComments);
  }, [isLoading, onCommentCountChange, totalComments]);

  const canSubmit =
    !formik.isSubmitting &&
    !imageError &&
    (!formik.errors.text ||
      (!formik.values.text.trim() && Boolean(imageFile))) &&
    Boolean(formik.values.text.trim() || imageFile);

  return (
    <Paper
      elevation={0}
      sx={{
        ...taskNestedFormSx(theme),
        width: "100%",
        p: 0,
        border: 0,
        boxShadow: "none",
        background: "transparent",
      }}
    >
      <Typography className="nested-form-eyebrow">
        CONVERSACIÓN DE LA EVIDENCIA
      </Typography>
      <Typography id="modal-title" className="nested-form-title" component="h2">
        Comentarios
      </Typography>
      <Typography id="modal-description" className="nested-form-description">
        Comparte observaciones y mantén el seguimiento con tu equipo.
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        gap={1}
        sx={{ mb: 1.5 }}
      >
        <Box
          role="status"
          aria-live="polite"
          sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              bgcolor: isConnected ? "success.main" : "text.disabled",
              boxShadow: isConnected
                ? `0 0 0 3px ${alpha(theme.palette.success.main, 0.14)}`
                : "none",
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {isConnected ? "En tiempo real" : "Reconectando"}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {totalComments} {totalComments === 1 ? "mensaje" : "mensajes"}
        </Typography>
      </Stack>

      <Box
        role="list"
        aria-label="Conversación de la evidencia"
        sx={{
          minHeight: 128,
          maxHeight: { xs: "42dvh", sm: "min(48dvh, 430px)" },
          overflowY: "auto",
          overscrollBehavior: "contain",
          mb: 1.5,
          p: { xs: 1, sm: 1.25 },
          bgcolor: alpha(theme.palette.background.default, 0.72),
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          scrollbarGutter: "stable",
        }}
      >
        {isLoading ? (
          <Box sx={{ minHeight: 112, display: "grid", placeItems: "center" }}>
            <CircularProgress size={24} aria-label="Cargando comentarios" />
          </Box>
        ) : comments.length === 0 ? (
          <Box
            sx={{
              minHeight: 112,
              display: "grid",
              placeItems: "center",
              px: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary" align="center">
              No hay comentarios aún. Sé la primera persona en participar.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1}>
            {comments.map((comment) => (
              <Box key={comment.id} role="listitem">
                <CommentItem
                  comment={comment}
                  evidence={evidence!}
                  onReply={setParentComment}
                  onLocalUpdate={handleUpdateComment}
                  onLocalDelete={handleDeleteComment}
                />
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {parentComment && (
        <Alert
          severity="info"
          icon={false}
          action={
            <Button
              size="small"
              color="inherit"
              onClick={() => setParentComment(null)}
              aria-label="Cancelar respuesta"
            >
              Cancelar
            </Button>
          }
          sx={{ mb: 1.25, py: 0.25, alignItems: "center" }}
        >
          <Typography variant="body2">
            Respondiendo a{" "}
            <strong>
              {parentComment.user?.first_name} {parentComment.user?.last_name}
            </strong>
          </Typography>
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        encType="multipart/form-data"
        noValidate
      >
        <TextField
          fullWidth
          multiline
          minRows={2}
          maxRows={5}
          id="comment-text"
          name="text"
          label={
            parentComment ? "Escribe una respuesta" : "Escribe un comentario"
          }
          placeholder="Añade contexto para tu equipo…"
          value={formik.values.text}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          onKeyDown={(event) => {
            if (
              (event.ctrlKey || event.metaKey) &&
              event.key === "Enter" &&
              canSubmit
            ) {
              event.preventDefault();
              void formik.submitForm();
            }
          }}
          error={formik.touched.text && Boolean(formik.errors.text)}
          helperText={
            formik.touched.text && formik.errors.text
              ? formik.errors.text
              : "Ctrl/⌘ + Enter para enviar"
          }
          disabled={formik.isSubmitting}
          inputProps={{ maxLength: 5000 }}
          sx={{
            "& .MuiOutlinedInput-root": { borderRadius: 2 },
            "& .MuiFormHelperText-root": { mx: 0.5 },
          }}
        />

        {imagePreview && imageFile && (
          <Box
            sx={{
              mt: 1.25,
              position: "relative",
              width: "fit-content",
              maxWidth: "100%",
              p: 0.75,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              bgcolor: "background.default",
            }}
          >
            <Box
              component="img"
              src={imagePreview}
              alt={`Vista previa de ${imageFile.name}`}
              sx={{
                display: "block",
                width: "auto",
                maxWidth: "100%",
                height: 112,
                objectFit: "cover",
                borderRadius: 1.5,
              }}
            />
            <IconButton
              size="small"
              onClick={removeImage}
              aria-label={`Quitar imagen ${imageFile.name}`}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                bgcolor: alpha(theme.palette.common.black, 0.72),
                color: theme.palette.common.white,
                "&:hover": { bgcolor: alpha(theme.palette.common.black, 0.88) },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: "block",
                maxWidth: 280,
                mt: 0.5,
                px: 0.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {imageFile.name} · {(imageFile.size / 1024 / 1024).toFixed(2)} MiB
            </Typography>
          </Box>
        )}

        {imageError && (
          <Alert
            severity="error"
            sx={{ mt: 1 }}
            onClose={() => setImageError("")}
          >
            {imageError}
          </Alert>
        )}

        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={COMMENT_IMAGE_ACCEPT}
          hidden
          onChange={handleImageChange}
          aria-label="Seleccionar imagen para el comentario"
        />

        <Box
          className="nested-form-footer"
          sx={{
            mt: 1.5,
            pt: 1.5,
            gap: 1,
            flexWrap: "wrap",
            justifyContent: { xs: "stretch", sm: "space-between" },
          }}
        >
          <Button
            component="label"
            htmlFor={inputId}
            variant="text"
            startIcon={<AddPhotoAlternateOutlinedIcon />}
            disabled={formik.isSubmitting}
            sx={{ mr: { sm: "auto" } }}
          >
            {imageFile ? "Cambiar imagen" : "Adjuntar imagen"}
          </Button>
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
            startIcon={<SendIcon sx={{ fontSize: 16 }} />}
            disabled={!canSubmit}
          >
            {formik.isSubmitting
              ? "Enviando…"
              : parentComment
                ? "Enviar respuesta"
                : "Enviar comentario"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default CommentsForm;
