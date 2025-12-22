import { Paper, Typography, Divider, List, useTheme } from "@mui/material";
import { ReviewTasksModel } from "@/modules/projects/domain/models/ReviewTasksModel";
import TaskItem from "../Items/TaskItem";

interface Props {
  title: string;
  tasks: ReviewTasksModel[];
  isHistoryReadonly: boolean;
  onGood?: (task: ReviewTasksModel) => void;
  onBad?: (task: ReviewTasksModel) => void;
  onUndo?: (task: ReviewTasksModel) => void;
  onOpenFiles: (files: any[]) => void;
}

export default function TaskList({ title, tasks, isHistoryReadonly, onGood, onBad, onUndo, onOpenFiles }: Props) {
  const theme = useTheme();

  // Separar evidencias y sin evidencia
const completedTask = tasks.filter(t => t.status === "Completed");
const incompleteTask = tasks.filter(t => t.status !== "Completed");
  const renderGroup = (label: string, groupTasks: ReviewTasksModel[]) => (
    <>
      {groupTasks.length > 0 && (
        <>
          <Typography variant="caption" sx={{ ml: 1, mt: 1, fontWeight: 600, color: "text.secondary" }}>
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
        </>
      )}
    </>
  );

  return (
    <Paper
      sx={{
        width: 300,
        flexGrow: 1,
        p: 1.5,
        bgcolor: theme.palette.background.paper,
        boxShadow: 2,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography variant="subtitle1" align="center" fontWeight={600}>
        {title}
      </Typography>
      <Divider sx={{ mb: 1 }} />
      <List sx={{ overflowY: "auto", flexGrow: 1 }}>
        {/* {renderGroup("Tareas con Evidencia", evidenceTasks)}
        {renderGroup("Tareas sin Evidencia", noEvidenceTasks)} */}
         {renderGroup("Tareas completas", completedTask)}
        {renderGroup("Tareas Sin Completar", incompleteTask)}
        {tasks.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: "center" }}>
            Sin tareas
          </Typography>
        )}
      </List>
    </Paper>
  );
}
