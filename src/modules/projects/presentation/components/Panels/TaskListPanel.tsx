import { Box } from "@mui/material";
import TaskList from "../Lists/TaskList";
import { ReviewTasksModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";

interface Props {
  pending: ReviewTasksModel[];
  good: ReviewTasksModel[];
  bad: ReviewTasksModel[];
  isHistoryReadonly: boolean;
  onGood: (task: ReviewTasksModel) => void;
  onBad: (task: ReviewTasksModel) => void;
  onUndo: (task: ReviewTasksModel) => void;
  onOpenFiles: (files: FilesModel[]) => void;
}

export default function TaskListPanel({
  pending,
  good,
  bad,
  isHistoryReadonly,
  onGood,
  onBad,
  onUndo,
  onOpenFiles,
}: Props) {
  return (
    <Box
      sx={{
        flex: 1,
        p: 3,
        display: "flex",
        gap: 2,
        overflowX: "auto",
        overflowY: "hidden",
        marginTop: "50px",
      }}
    >
      <TaskList
        title="Tareas Pendientes"
        tasks={pending}
        isHistoryReadonly={isHistoryReadonly}
        onGood={onGood}
        onBad={onBad}
        onOpenFiles={onOpenFiles}
      />
      <TaskList
        title="Tareas Buenas"
        tasks={good}
        isHistoryReadonly={isHistoryReadonly}
        onUndo={onUndo}
        onOpenFiles={onOpenFiles}
      />
      <TaskList
        title="Tareas Malas"
        tasks={bad}
        isHistoryReadonly={isHistoryReadonly}
        onUndo={onUndo}
        onOpenFiles={onOpenFiles}
      />
    </Box>
  );
}
