import {
  Box,
  Button,
  Chip,
  IconButton,
  ListItem,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import FilePresentIcon from "@mui/icons-material/FilePresent";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import UndoIcon from "@mui/icons-material/Undo";
import { ReviewTasksModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import { formatDateTimeCR } from "@/core/utils/dateTime";

interface Props {
  task: ReviewTasksModel;
  isHistoryReadonly: boolean;
  onGood?: (task: ReviewTasksModel) => void;
  onBad?: (task: ReviewTasksModel) => void;
  onUndo?: (task: ReviewTasksModel) => void;
  onOpenFiles: (files: FilesModel[]) => void;
}

export default function TaskItem({
  task,
  isHistoryReadonly,
  onGood,
  onBad,
  onUndo,
  onOpenFiles,
}: Props) {
  const theme = useTheme();
  const isCompleted = task.status === "Completed";

  return (
    <ListItem
      key={task.id}
      sx={{
        mb: 1,
        p: 1.1,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        boxShadow: "0 4px 10px rgba(15,23,42,0.05)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 1.2,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="subtitle2"
          fontWeight={700}
          noWrap
          title={task.name}
        >
          {task.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            mt: 0.2,
            mb: 0.8,
          }}
        >
          {task.description || "Sin descripción"}
        </Typography>
        <Chip
          size="small"
          label={isCompleted ? "Completada" : "Sin completar"}
          color={isCompleted ? "success" : "default"}
          variant={isCompleted ? "filled" : "outlined"}
          sx={{ fontWeight: 600 }}
        />
        {isCompleted && (
          <Chip
            size="small"
            variant="outlined"
            sx={{ ml: 0.5 }}
            color={
              task.review?.status === "approved"
                ? "success"
                : task.review?.status === "changes_requested"
                  ? "error"
                  : "warning"
            }
            label={
              task.review?.status === "approved"
                ? "Aprobada"
                : task.review?.status === "changes_requested"
                  ? "Requiere cambios"
                  : "En revisión"
            }
          />
        )}
        {task.review?.reviewer && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 0.75 }}
          >
            Revisado por {task.review.reviewer}
            {task.review.reviewed_at
              ? ` · ${formatDateTimeCR(task.review.reviewed_at)}`
              : ""}
          </Typography>
        )}
        {task.review?.reason && (
          <Typography
            variant="caption"
            color="error.main"
            sx={{ display: "block", mt: 0.5, overflowWrap: "anywhere" }}
          >
            Motivo: {task.review.reason}
          </Typography>
        )}
      </Box>

      <Stack
        direction="row"
        spacing={0.7}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
      >
        {task.is_evidence && (
          <Tooltip title="Ver evidencias" arrow>
            <IconButton
              size="small"
              color="primary"
              onClick={() => onOpenFiles(task.files || [])}
              sx={{
                border: "1px solid",
                borderColor: theme.palette.divider,
                borderRadius: 1.5,
                width: 32,
                height: 32,
              }}
            >
              <FilePresentIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {onGood && (
          <Button
            size="small"
            onClick={() => onGood(task)}
            variant="contained"
            color="success"
            startIcon={<ThumbUpIcon />}
            disabled={isHistoryReadonly || !isCompleted}
            sx={{ textTransform: "none", borderRadius: 1.5, minWidth: 82 }}
          >
            Bueno
          </Button>
        )}

        {onBad && (
          <Button
            size="small"
            color="error"
            variant="contained"
            onClick={() => onBad(task)}
            startIcon={<ThumbDownIcon />}
            disabled={isHistoryReadonly || !isCompleted}
            sx={{ textTransform: "none", borderRadius: 1.5, minWidth: 76 }}
          >
            Malo
          </Button>
        )}

        {onUndo && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => onUndo(task)}
            startIcon={<UndoIcon />}
            disabled={isHistoryReadonly}
            sx={{ textTransform: "none", borderRadius: 1.5, minWidth: 92 }}
          >
            Deshacer
          </Button>
        )}
      </Stack>
    </ListItem>
  );
}
