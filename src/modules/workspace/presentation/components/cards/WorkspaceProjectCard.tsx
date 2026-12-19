import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import type { ProjectOverviewModel } from "../../../domain/models/ProjectOverviewModel";
import { formatDateCR } from "@/core/utils/dateTime";

function dateLabel(value: string | null) {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? formatDateCR(value) : "Sin fecha";
}

function attentionLabel(project: ProjectOverviewModel) {
  if (project.attention === "overdue") return "Requiere atención";
  if (project.attention === "upcoming") return "Próxima entrega";
  return "En curso";
}

type Props = {
  project: ProjectOverviewModel;
  onDetails: (project: ProjectOverviewModel) => void;
  onOpen: (id: number) => void;
  onReview: (id: number) => void;
};

export default function WorkspaceProjectCard({
  project,
  onDetails,
  onOpen,
  onReview,
}: Props) {
  return (
    <Paper
      component="article"
      variant="outlined"
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: 3,
        borderLeft: "3px solid",
        borderLeftColor:
          project.attention === "overdue"
            ? "error.main"
            : project.attention === "upcoming"
              ? "warning.main"
              : "divider",
        transition: "border-color .18s, background-color .18s",
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1fr) 180px 196px",
          },
          alignItems: "center",
          columnGap: 2.5,
          rowGap: 2,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Typography
              component="h2"
              variant="h6"
              fontWeight={750}
              sx={{ overflowWrap: "anywhere" }}
            >
              {project.name}
            </Typography>
            <Chip
              size="small"
              label={attentionLabel(project)}
              color={
                project.attention === "overdue"
                  ? "error"
                  : project.attention === "upcoming"
                    ? "warning"
                    : "default"
              }
              variant="outlined"
            />
          </Stack>
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{ mt: 0.5, overflowWrap: "anywhere", maxWidth: 600 }}
          >
            {project.description || "Sin descripción"}
          </Typography>
          <Stack
            direction="row"
            spacing={2}
            flexWrap="wrap"
            useFlexGap
            sx={{ mt: 2 }}
          >
            <Typography variant="caption" color="text.secondary">
              Entrega · {dateLabel(project.endDate)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Equipo · {project.teamSize}
            </Typography>
            {project.overdueTasks > 0 && (
              <Typography variant="caption" color="error.main" fontWeight={700}>
                {project.overdueTasks}{" "}
                {project.overdueTasks === 1
                  ? "tarea vencida"
                  : "tareas vencidas"}
              </Typography>
            )}
            {!project.overdueTasks && project.dueSoonTasks > 0 && (
              <Typography
                variant="caption"
                color="warning.main"
                fontWeight={700}
              >
                {project.dueSoonTasks}{" "}
                {project.dueSoonTasks === 1
                  ? "tarea próxima"
                  : "tareas próximas"}
              </Typography>
            )}
          </Stack>
        </Box>
        <Box sx={{ width: "100%", minWidth: 0 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
          >
            <Typography variant="caption" color="text.secondary">
              Avance
            </Typography>
            <Typography variant="subtitle2" fontWeight={750}>
              {project.progress}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={project.progress}
            sx={{ mt: 0.75, height: 7, borderRadius: 8 }}
            aria-label={`Avance de ${project.name}`}
          />
          <Typography variant="caption" color="text.secondary">
            {project.completedTasks} de {project.totalTasks} tareas listas
          </Typography>
        </Box>
        <Box
          role="group"
          aria-label={`Acciones de ${project.name}`}
          sx={{
            width: "100%",
            minWidth: 0,
            pt: { xs: 2, md: 0 },
            pl: { xs: 0, md: 2.5 },
            borderTop: { xs: "1px solid", md: 0 },
            borderLeft: { xs: 0, md: "1px solid" },
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "1fr",
              },
              gap: 0.75,
            }}
          >
            <Button
              size="small"
              variant="text"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => onDetails(project)}
              aria-label={`Ver detalles de ${project.name}`}
              sx={{
                minHeight: 38,
                minWidth: 0,
                px: 1.25,
                justifyContent: "flex-start",
                whiteSpace: "nowrap",
              }}
            >
              Ver detalles
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<FactCheckOutlinedIcon />}
              onClick={() => onReview(project.id)}
              aria-label={`Revisar proyecto ${project.name}`}
              sx={{
                minHeight: 38,
                minWidth: 0,
                px: 1.25,
                justifyContent: "flex-start",
                whiteSpace: "nowrap",
              }}
            >
              Revisar proyecto
            </Button>
          </Box>
          <Button
            fullWidth
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            onClick={() => onOpen(project.id)}
            aria-label={`Abrir proyecto ${project.name}`}
            sx={{
              mt: 1,
              minHeight: 42,
              px: 1.5,
              justifyContent: "space-between",
              whiteSpace: "nowrap",
              fontWeight: 700,
            }}
          >
            Abrir proyecto
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
