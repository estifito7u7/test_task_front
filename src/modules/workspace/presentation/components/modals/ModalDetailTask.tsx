import { useRef } from "react";
import {
  alpha,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { TaskModel } from "../../../domain/models/TaskModel";
import {
  taskDate,
  taskPriorityLabels,
  taskStatusLabels,
} from "../../utils/taskFilters";

interface Props {
  task: TaskModel | null;
  onClose: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  Created: "#526779",
  In_Progress: "#9A670C",
  Completed: "#427A63",
};

const PRIORITY_COLORS: Record<string, string> = {
  High: "#AD5954",
  Medium: "#9A670C",
  Low: "#526779",
};

function InfoBlock({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 36,
          height: 36,
          borderRadius: 1.5,
          flexShrink: 0,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.14),
          color: "text.primary",
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={600}
          textTransform="uppercase"
          letterSpacing={0.6}
          display="block"
        >
          {label}
        </Typography>
        <Typography
          variant="body2"
          color="text.primary"
          fontWeight={500}
          sx={{ overflowWrap: "anywhere" }}
        >
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function ModalDetailTask({ task, onClose }: Props) {
  // Conserva la última tarea para que el contenido no parpadee durante la animación de cierre.
  const lastTask = useRef<TaskModel | null>(null);
  if (task) lastTask.current = task;
  const shown = task ?? lastTask.current;
  const open = Boolean(task);

  if (!shown) return null;

  const statusColor = STATUS_COLORS[shown.status ?? ""] ?? "#B4A69D";
  const priorityColor = PRIORITY_COLORS[shown.priority ?? ""] ?? "#B4A69D";
  const statusLabel = taskStatusLabels[shown.status ?? ""] ?? "Sin estado";
  const priorityLabel =
    taskPriorityLabels[shown.priority ?? ""] ?? "Sin prioridad";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="task-detail-title"
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      {/* Hero header */}
      <Box
        sx={{
          px: 3,
          pt: 3,
          pb: 2.5,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
        }}
      >
        <Typography
          id="task-detail-title"
          variant="h5"
          fontWeight={700}
          color="text.primary"
          sx={{ overflowWrap: "anywhere", lineHeight: 1.35 }}
        >
          {shown.name}
        </Typography>
        <Stack
          direction="row"
          spacing={0.75}
          alignItems="center"
          sx={{ mt: 1, flexWrap: "wrap", gap: 0.75 }}
        >
          <FolderOutlinedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ overflowWrap: "anywhere" }}
          >
            {shown.projectName}
          </Typography>
          <Typography variant="body2" color="text.disabled">
            •
          </Typography>
          <ViewColumnOutlinedIcon
            sx={{ fontSize: 16, color: "text.secondary" }}
          />
          <Typography variant="body2" color="text.secondary">
            {shown.columnName}
          </Typography>
        </Stack>
        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 2, flexWrap: "wrap", gap: 1 }}
        >
          <Chip
            label={statusLabel}
            size="small"
            sx={{
              bgcolor: alpha(statusColor, 0.14),
              color: statusColor,
              fontWeight: 700,
              fontSize: "0.78rem",
              height: 26,
              border: `1px solid ${alpha(statusColor, 0.35)}`,
            }}
          />
          <Chip
            label={`Prioridad ${priorityLabel.toLowerCase()}`}
            size="small"
            sx={{
              bgcolor: alpha(priorityColor, 0.14),
              color: priorityColor,
              fontWeight: 700,
              fontSize: "0.78rem",
              height: 26,
              border: `1px solid ${alpha(priorityColor, 0.35)}`,
            }}
          />
        </Stack>
      </Box>

      <Divider />

      <DialogContent sx={{ p: 3 }}>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6}>
            <InfoBlock
              icon={<PlayCircleOutlineIcon sx={{ fontSize: 19 }} />}
              label="Inicio"
              value={taskDate(shown.start_date)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoBlock
              icon={<EventOutlinedIcon sx={{ fontSize: 19 }} />}
              label="Entrega"
              value={taskDate(shown.end_date)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoBlock
              icon={<FlagOutlinedIcon sx={{ fontSize: 19 }} />}
              label="Prioridad"
              value={priorityLabel}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoBlock
              icon={<ViewColumnOutlinedIcon sx={{ fontSize: 19 }} />}
              label="Columna"
              value={shown.columnName}
            />
          </Grid>
        </Grid>

        {shown.description && (
          <>
            <Divider sx={{ my: 3 }} />
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  flexShrink: 0,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.14),
                  color: "text.primary",
                }}
              >
                <NotesOutlinedIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={600}
                  textTransform="uppercase"
                  letterSpacing={0.6}
                  display="block"
                  sx={{ mb: 0.5 }}
                >
                  Descripción
                </Typography>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    bgcolor: "background.default",
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                      lineHeight: 1.7,
                    }}
                  >
                    {shown.description}
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </>
        )}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 600 }}>
          Cerrar
        </Button>
        <Button
          component={Link}
          to={`/projects/${shown.project}/`}
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          sx={{ fontWeight: 600, px: 2.5 }}
        >
          Abrir proyecto
        </Button>
      </DialogActions>
    </Dialog>
  );
}
