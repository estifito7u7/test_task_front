import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import AddCommentIcon from "@mui/icons-material/AddComment";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import CommentsService from "@/modules/projects/composition/commentsService";
import {
  countCommentTree,
  hydrateCommentThreads,
} from "../../utils/comments/commentTree";

interface Props {
  task: TaskModel;
  evidence: EvidenceModel;
  handleDelete: (evidence: EvidenceModel) => void;
  handleUpdate: (evidence: EvidenceModel) => void;
  handleOpenFiles: (evidence: EvidenceModel) => void;
  handleOpenComments: (evidence: EvidenceModel) => void;
  isAssigned: boolean;
}

const EvidenceCard = ({
  evidence,
  handleDelete,
  handleUpdate,
  handleOpenFiles,
  handleOpenComments,
  isAssigned,
  task,
}: Props) => {
  const [commentCount, setCommentCount] = useState(
    evidence.comments_count || 0,
  );
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    if (typeof evidence.comments_count === "number") {
      setCommentCount(evidence.comments_count);
      return;
    }

    let cancelled = false;
    const loadCommentCount = async () => {
      if (!evidence.id) return;
      try {
        const roots = await CommentsService.getComments(evidence.id);
        const threads = await hydrateCommentThreads(roots, (commentId) =>
          CommentsService.getCommentsReplies(commentId),
        );
        if (!cancelled) setCommentCount(countCommentTree(threads));
      } catch {
        if (!cancelled) setCommentCount(0);
      }
    };
    void loadCommentCount();
    return () => {
      cancelled = true;
    };
  }, [evidence.comments_count, evidence.id]);

  const isEditable =
    (isAssigned || task.in_charge?.id === user?.id) && task.active === true;

  return (
    <Card
      sx={{
        width: "100%",
        my: 1.5,
        borderRadius: 3,
        overflow: "hidden",
        boxSizing: "border-box",
        boxShadow: (theme) =>
          theme.palette.mode === "dark"
            ? "0 2px 12px rgba(255,255,255,0.08)"
            : "0 2px 12px rgba(0,0,0,0.08)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 4px 18px rgba(255,255,255,0.12)"
              : "0 4px 18px rgba(0,0,0,0.12)",
        },
      }}
    >
      <CardHeader
        sx={{
          py: 2,
          px: 2,
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
        action={
          <Box display="flex" alignItems="center" gap={0.5} flexWrap="nowrap">
            <Tooltip
              title={`${commentCount} ${commentCount === 1 ? "mensaje" : "mensajes"}`}
              arrow
            >
              <span>
                <IconButton
                  aria-label={`Abrir comentarios. ${commentCount} ${commentCount === 1 ? "mensaje" : "mensajes"}`}
                  color="default"
                  size="small"
                  disabled={!isEditable}
                  onClick={() => handleOpenComments(evidence)}
                >
                  <Badge
                    badgeContent={commentCount}
                    color="primary"
                    max={999}
                    showZero
                  >
                    <AddCommentIcon fontSize="small" />
                  </Badge>
                </IconButton>
              </span>
            </Tooltip>

            {evidence.is_files && (
              <Tooltip title="Ver archivos" arrow>
                <span>
                  <IconButton
                    aria-label="Abrir archivos de la evidencia"
                    color="default"
                    size="small"
                    disabled={!isEditable}
                    onClick={() => handleOpenFiles(evidence)}
                  >
                    <AttachFileIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        }
      />

      <CardContent
        sx={{
          pt: 0.5,
          px: 2,
          pb: 1,
          wordWrap: "break-word",
          overflowWrap: "break-word",
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontSize: "0.95rem",
            color: "text.primary",
            whiteSpace: "pre-wrap",
            mb: 1.5,
            lineHeight: 1.5,
          }}
        >
          {evidence.comment}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        <CardActions
          disableSpacing
          sx={{ p: 0, display: "flex", justifyContent: "center" }}
        >
          <ButtonGroup
            variant="contained"
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              flexWrap: "nowrap",
              width: "100%",
            }}
          >
            <Button
              startIcon={<EditIcon />}
              color="primary"
              onClick={() => handleUpdate(evidence)}
              disabled={!isEditable}
              fullWidth
            >
              Editar
            </Button>
            <Button
              startIcon={<DeleteIcon />}
              color="error"
              onClick={() => handleDelete(evidence)}
              disabled={!isEditable}
              fullWidth
            >
              Eliminar
            </Button>
          </ButtonGroup>
        </CardActions>
      </CardContent>
    </Card>
  );
};

export default EvidenceCard;
