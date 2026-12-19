import { Box, Button, Paper, Typography } from "@mui/material";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import type { TaskModel } from "../../../domain/models/TaskModel";
import TaskCard from "../cards/TaskCard";

interface Props {
  tasks: TaskModel[];
  filtered: boolean;
  view: "grid" | "list";
  onClear: () => void;
  onOpen: (task: TaskModel) => void;
  progressByTask?: Record<number, number>;
}

export default function TasksList({
  tasks,
  filtered,
  view,
  onClear,
  onOpen,
  progressByTask,
}: Props) {
  if (!tasks.length)
    return (
      <Paper
        variant="outlined"
        sx={{
          textAlign: "center",
          p: 5,
          borderRadius: 3,
          borderStyle: "dashed",
        }}
      >
        <TaskAltIcon sx={{ fontSize: 40, color: "primary.main", mb: 1 }} />
        <Typography component="h2" variant="h6">
          {filtered ? "No hay coincidencias" : "No tienes tareas asignadas"}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {filtered
            ? "Prueba con otros filtros."
            : "Las tareas que te asignen en tus proyectos aparecerán aquí."}
        </Typography>
        {filtered && (
          <Button onClick={onClear} sx={{ mt: 2 }}>
            Limpiar filtros
          </Button>
        )}
      </Paper>
    );
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns:
          view === "list"
            ? "1fr"
            : {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                xl: "repeat(4, minmax(0, 1fr))",
              },
        gap: 2,
      }}
    >
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onOpen={onOpen}
          compact={view === "list"}
          progressOverride={progressByTask?.[task.id]}
        />
      ))}
    </Box>
  );
}
