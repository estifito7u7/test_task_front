import {
  Box,
  Chip,
  Divider,
  List,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { ReviewTasksModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import TaskItem from "../items/TaskItem";

interface Props {
  title: string;
  tasks: ReviewTasksModel[];
  isHistoryReadonly: boolean;
  onGood?: (task: ReviewTasksModel) => void;
  onBad?: (task: ReviewTasksModel) => void;
  onUndo?: (task: ReviewTasksModel) => void;
  onOpenFiles: (files: FilesModel[]) => void;
}

export default function TaskList({
  title,
  tasks,
  isHistoryReadonly,
  onGood,
  onBad,
  onUndo,
  onOpenFiles,
}: Props) {
  const theme = useTheme();

  const completedTask = tasks.filter((task) => task.status === "Completed");
  const incompleteTask = tasks.filter((task) => task.status !== "Completed");

  const titleColor =
    title === "Tareas Buenas"
      ? "success"
      : title === "Tareas Malas"
        ? "error"
        : "warning";

  const renderGroup = (label: string, groupTasks: ReviewTasksModel[]) => (
    <Box sx={{ mb: 1.4 }}>
      {groupTasks.length > 0 && (
        <Stack spacing={0.7}>
          <Typography
            variant="caption"
            sx={{ ml: 0.4, fontWeight: 700, color: "text.secondary" }}
          >
            {label}
          </Typography>
          {groupTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isHistoryReadonly={isHistoryReadonly}
              onGood={onGood}
              onBad={onBad}
              onUndo={onUndo}
              onOpenFiles={onOpenFiles}
            />
          ))}
        </Stack>
      )}
    </Box>
  );

  return (
    <Paper
      sx={{
        width: { xs: "100%", md: 330 },
        minWidth: { xs: "100%", md: 330 },
        flexGrow: 1,
        p: 1.3,
        bgcolor: theme.palette.background.paper,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 6px 16px rgba(15,23,42,0.06)",
        borderRadius: 2.5,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {title}
        </Typography>
        <Chip
          size="small"
          label={tasks.length}
          color={titleColor}
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      </Stack>
      <Divider sx={{ mb: 1.1 }} />
      <List sx={{ overflowY: "auto", flexGrow: 1, px: 0.1 }}>
        {renderGroup("Tareas completas", completedTask)}
        {renderGroup("Tareas Sin Completar", incompleteTask)}
        {tasks.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 2, textAlign: "center" }}
          >
            Sin tareas
          </Typography>
        )}
      </List>
    </Paper>
  );
}
