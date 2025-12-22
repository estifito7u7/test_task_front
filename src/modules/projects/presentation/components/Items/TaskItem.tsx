import {
  ListItem,
  ListItemText,
  Stack,
  IconButton,
  Button,
  useTheme,
} from "@mui/material";
import FilePresentIcon from "@mui/icons-material/FilePresent";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import UndoIcon from "@mui/icons-material/Undo";
import { ReviewTasksModel } from "@/modules/projects/domain/models/ReviewTasksModel";

interface Props {
  task: ReviewTasksModel;
  isHistoryReadonly: boolean;
  onGood?: (task: ReviewTasksModel) => void;
  onBad?: (task: ReviewTasksModel) => void;
  onUndo?: (task: ReviewTasksModel) => void;
  onOpenFiles: (files: any[]) => void;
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

  return (
    <ListItem
      key={task.id}
      sx={{
        mb: 1,
        bgcolor: theme.palette.background.default,
        borderRadius: 1,
        boxShadow: 1,
        "&:hover": { bgcolor: theme.palette.action.hover },
      }}
      secondaryAction={
        <Stack direction="row" spacing={1} alignItems="center">
          {task.is_evidence && (
            <IconButton size="small" color="primary" onClick={() => onOpenFiles(task.files!)}>
              <FilePresentIcon />
            </IconButton>
          )}
          {!isHistoryReadonly && task.status === "Completed" && onGood && (
            <Button
              size="small"
              onClick={() => onGood(task)}
              variant="contained"
              color="success"
              startIcon={<ThumbUpIcon />}
            >
              Bueno
            </Button>
          )}
          {!isHistoryReadonly && task.status === "Completed" && onBad && (
            <Button
              size="small"
              color="error"
              variant="contained"
              onClick={() => onBad(task)}
              startIcon={<ThumbDownIcon />}
            >
              Malo
            </Button>
          )}
          {!isHistoryReadonly && onUndo && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => onUndo(task)}
              startIcon={<UndoIcon />}
            >
              Deshacer
            </Button>
          )}
        </Stack>
      }
    >
      <ListItemText primary={task.name} secondary={task.description} />
    </ListItem>
  );
}
