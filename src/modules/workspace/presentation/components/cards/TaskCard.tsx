import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { TaskModel } from "../../../domain/models/TaskModel";
import {
  taskDate,
  taskPriorityLabels,
  taskStatusLabels,
} from "../../utils/taskFilters";

interface Props {
  task: TaskModel;
  onOpen: (task: TaskModel) => void;
  compact?: boolean;
  progressOverride?: number;
}
export default function TaskCard({
  task,
  onOpen,
  compact = false,
  progressOverride,
}: Props) {
  const progress =
    task.status === "Completed"
      ? 100
      : Math.max(
          0,
          Math.min(
            100,
            progressOverride ??
              task.progress ??
              (task.status === "In_Progress" ? 50 : 0),
          ),
        );
  return (
    <Card
      variant="outlined"
      sx={{
        p: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: compact ? { xs: "column", md: "row" } : "column",
        alignItems: compact ? { md: "center" } : undefined,
        gap: 2,
        borderRadius: 3,
        boxShadow: "none",
        borderColor: task.isOverdue ? "error.light" : "divider",
        "&:hover": { borderColor: "primary.main" },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
          <Avatar
            variant="rounded"
            sx={{
              width: 26,
              height: 26,
              fontSize: 12,
              bgcolor: "action.selected",
              color: "primary.main",
              fontWeight: 700,
            }}
          >
            {task.projectName?.trim()?.[0]?.toLocaleUpperCase() ?? "P"}
          </Avatar>
          <Typography variant="caption" color="text.secondary" noWrap>
            {task.projectName}
          </Typography>
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ ml: "auto !important" }}
          >
            #{task.id}
          </Typography>
        </Stack>
        <Typography
          component="h2"
          variant="subtitle1"
          fontWeight={700}
          sx={{ overflowWrap: "anywhere", mb: 1 }}
        >
          {task.name || "Tarea sin nombre"}
        </Typography>
        {!compact && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              overflowWrap: "anywhere",
              minHeight: 40,
            }}
          >
            {task.description || "Sin descripción"}
          </Typography>
        )}
      </Box>
      <Stack
        direction="row"
        gap={0.75}
        flexWrap="wrap"
        sx={compact ? { width: { md: 215 } } : undefined}
      >
        <Chip
          size="small"
          label={taskStatusLabels[task.status ?? ""] ?? "Sin estado"}
          color={
            task.status === "Completed"
              ? "success"
              : task.status === "In_Progress"
                ? "info"
                : "default"
          }
        />
        <Chip
          size="small"
          variant="outlined"
          label={taskPriorityLabels[task.priority ?? ""] ?? "Sin prioridad"}
          color={task.priority === "High" ? "error" : "default"}
        />
      </Stack>
      <Box sx={{ minWidth: 100, width: compact ? { md: 130 } : undefined }}>
        <Stack direction="row" justifyContent="space-between" mb={0.75}>
          <Typography variant="caption" color="text.secondary">
            Avance por etapa
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {task.columnName ||
              taskStatusLabels[task.status ?? ""] ||
              "En curso"}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progress}
          aria-label={`Avance de ${task.name || "la tarea"} por etapas`}
          sx={{
            height: 6,
            borderRadius: 5,
            bgcolor: "action.hover",
            "& .MuiLinearProgress-bar": {
              borderRadius: 5,
              transition: "transform .35s ease",
            },
          }}
        />
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{
          mt: compact ? 0 : "auto",
          pt: compact ? 0 : 1.5,
          borderTop: compact ? 0 : "1px solid",
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            color: task.isOverdue ? "error.main" : "text.secondary",
          }}
        >
          <Stack direction="row" alignItems="center" gap={0.75}>
            <EventOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">{taskDate(task.end_date)}</Typography>
          </Stack>
          {task.isOverdue && (
            <Typography variant="caption" fontWeight={700}>
              Vencida
            </Typography>
          )}
        </Box>
        <Button
          size="small"
          endIcon={<ArrowForwardIcon />}
          onClick={() => onOpen(task)}
          aria-label={`Ver detalle de ${task.name || task.id}`}
        >
          Detalle
        </Button>
      </Stack>
    </Card>
  );
}
