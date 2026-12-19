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
import CommentIcon from '@mui/icons-material/Comment';
import AddCommentIcon from "@mui/icons-material/AddComment";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import CommentsService from "@/modules/projects/application/services/CommentsService";

interface Props {
  task: TaskModel;
  evidence: EvidenceModel;
  handleDelete: (evidence: EvidenceModel) => void;
  handleUpdate: (evidence: EvidenceModel) => void;
  handleOpenFiles: (evidence: EvidenceModel) => void;
  handleOpenComments: (evidence: EvidenceModel) => void;
  isAssigned: boolean;
}

export interface Comment {
  id: number;
  evidence: number;
  user: UserModel;
  text: string;
  parent: number | null;
  created_at: string;
  updated_at?: string;
  replies: Comment[];
  reactions: Reaction[];
}

export interface Reaction {
  id: number;
  type: "like" | "dislike";
  user: string;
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
  const [comments, setComments] = useState<Comment[]>([]);
  const user = useSelector((state: RootState) => state.auth.user);

  const getComments = async () => {
    if (!evidence?.id) return;
    const res = await CommentsService.getComments(evidence.id);
    setComments(res.results);
  };

  useEffect(() => {
    getComments();
  }, [evidence?.id]);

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
      {/* Encabezado con acciones */}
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
            {/* Comentarios */}
            <Tooltip title="Ver comentarios" arrow>
              <IconButton
                aria-label="comments"
                color="default"
                size="small"
                disabled={!isEditable}
                onClick={() => handleOpenComments(evidence)}
              >
                {/* {comments.length ? (
                  <Badge badgeContent={comments.length} color="primary" max={99}>
                    <CommentIcon fontSize="small" />
                  </Badge>
                ) : (
                  <AddCommentIcon fontSize="small" />
                )} */}

                      <AddCommentIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Archivos */}
            {evidence.is_files && (
              <Tooltip title="Ver archivos" arrow>
                <IconButton
                  aria-label="files"
                  color="default"
                  size="small"
                  disabled={!isEditable}
                  onClick={() => handleOpenFiles(evidence)}
                >
                  <AttachFileIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        }
      />

      {/* Contenido */}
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

        {/* Botones de acción */}
        <CardActions
          disableSpacing
          sx={{
            p: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <ButtonGroup
            variant="contained"
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              flexWrap: "nowrap",
              width:"100%"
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
