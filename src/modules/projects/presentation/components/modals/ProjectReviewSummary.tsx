import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArchiveRounded,
  ArrowBackRounded,
  ArrowForwardRounded,
  AssignmentTurnedInOutlined,
  AttachFileRounded,
  CalendarTodayOutlined,
  CheckCircleRounded,
  FactCheckOutlined,
  FolderOpenRounded,
  GroupsOutlined,
  PersonOutlineRounded,
  PictureAsPdfRounded,
  BarChartRounded,
} from "@mui/icons-material";
import type { ProjectModel } from "../../../domain/models/ProjectModel";
import type { TaskReviewSummary } from "../../../domain/models/ReviewTasksModel";
import type { ReactNode } from "react";
import { formatDateCR } from "@/core/utils/dateTime";

interface Props {
  project: ProjectModel;
  review: TaskReviewSummary;
  downloading: boolean;
  archiving: boolean;
  onBack: () => void;
  onDownload: () => void;
  onArchive: () => void;
  onFiles: () => void;
  onCharts: () => void;
}

const formatDate = (value?: string) => {
  if (!value) return "Sin definir";
  const date = new Date(value);
  return Number.isFinite(+date) ? formatDateCR(value) : "Sin definir";
};
const priorities: Record<string, string> = {
  High: "Alta",
  Medium: "Media",
  Low: "Baja",
};
const panel = {
  p: { xs: 2, md: 3 },
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 3,
  boxShadow: "none",
};

function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start">
      <Box
        sx={{
          display: "flex",
          color: "text.secondary",
          pt: 0.3,
          "& svg": { fontSize: 19 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ overflowWrap: "anywhere", mt: 0.3 }}
        >
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function ProjectReviewSummary({
  project,
  review,
  downloading,
  archiving,
  onBack,
  onDownload,
  onArchive,
  onFiles,
  onCharts,
}: Props) {
  const tasks = [...review.approved, ...review.rejected, ...review.pending];
  const total = tasks.length;
  const approvalRate = total
    ? Math.round((review.approved.length / total) * 100)
    : 0;
  const files = new Set(
    tasks.flatMap((task) =>
      (task.files ?? []).map((file, index) =>
        file.id != null ? `file-${file.id}` : `${task.id}-${index}`,
      ),
    ),
  );
  const members = new Set(project.assign ?? []);
  if (project.in_charge?.id != null) members.add(project.in_charge.id);
  const owner =
    [project.in_charge?.first_name, project.in_charge?.last_name]
      .filter(Boolean)
      .join(" ") || "Sin responsable asignado";
  const ready =
    total > 0 && review.pending.length === 0 && review.rejected.length === 0;
  const metrics = [
    {
      label: "Tareas evaluadas",
      value: review.approved.length + review.rejected.length,
      note: `${total} tareas en la revisión`,
      icon: <FactCheckOutlined />,
      color: "primary.main",
    },
    {
      label: "Tareas aprobadas",
      value: review.approved.length,
      note: `${approvalRate}% de aprobación`,
      icon: <AssignmentTurnedInOutlined />,
      color: "success.main",
    },
    {
      label: "Por corregir",
      value: review.rejected.length,
      note: review.rejected.length
        ? "Requieren otra revisión"
        : "Sin observaciones pendientes",
      icon: <CheckCircleRounded />,
      color: review.rejected.length ? "warning.main" : "success.main",
    },
    {
      label: "Archivos adjuntos",
      value: files.size,
      note: "En las tareas evaluadas",
      icon: <AttachFileRounded />,
      color: "primary.main",
    },
  ];

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        minWidth: 0,
        overflowY: "auto",
        p: { xs: 2, sm: 3, lg: 5 },
        "& *": { boxSizing: "border-box" },
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1440,
          mx: "auto",
          "& .MuiButton-root": {
            textTransform: "none",
            borderRadius: 2,
            boxShadow: "none",
            minHeight: 42,
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          sx={{ mb: 2, flexWrap: "wrap" }}
        >
          <Button
            color="inherit"
            startIcon={<ArrowBackRounded />}
            onClick={onBack}
            sx={{ color: "text.secondary", px: 0 }}
          >
            Volver a la evaluación
          </Button>
          <Typography variant="caption" color="text.secondary">
            PROYECTO {project.id != null ? `#${project.id}` : ""} / RESUMEN DE
            REVISIÓN
          </Typography>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            ...panel,
            p: { xs: 2.5, md: 4 },
            mb: 3,
            backgroundImage: (theme) =>
              `linear-gradient(120deg, ${alpha(theme.palette.primary.main, 0.09)}, transparent 65%)`,
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0,1fr)",
                md: "minmax(0,1fr) 280px",
              },
              gap: { xs: 3, md: 5 },
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "primary.main",
                  fontSize: 10,
                  letterSpacing: ".16em",
                  fontWeight: 700,
                }}
              >
                RESULTADO DE LA EVALUACIÓN
              </Typography>
              <Typography
                component="h1"
                sx={{
                  mt: 1,
                  mb: 1.5,
                  fontSize: { xs: 27, sm: 34, lg: 42 },
                  lineHeight: 1.15,
                  fontWeight: 700,
                  letterSpacing: "-.04em",
                  overflowWrap: "anywhere",
                }}
              >
                {project.name || "Proyecto sin nombre"}
              </Typography>
              <Typography
                color="text.secondary"
                variant="body2"
                sx={{
                  maxWidth: 750,
                  lineHeight: 1.8,
                  whiteSpace: "pre-line",
                  overflowWrap: "anywhere",
                }}
              >
                {project.description?.trim() ||
                  "Este proyecto no tiene una descripción registrada."}
              </Typography>
              <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 2.5 }}>
                <Chip
                  size="small"
                  label={`Prioridad ${priorities[project.priority ?? ""]?.toLowerCase() || "sin definir"}`}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  icon={<GroupsOutlined />}
                  label={`${members.size} integrantes`}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  label={`${project.columns?.length ?? 0} etapas de trabajo`}
                  variant="outlined"
                />
              </Stack>
            </Box>
            <Box
              sx={{
                borderRadius: 3,
                p: 2.5,
                bgcolor: (theme) => alpha(theme.palette.success.main, 0.07),
                border: "1px solid",
                borderColor: (theme) => alpha(theme.palette.success.main, 0.18),
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <CheckCircleRounded color="success" />
                <Typography fontWeight={700} color="success.main">
                  {ready ? "Revisión aprobada" : "Revisión en curso"}
                </Typography>
              </Stack>
              <Typography
                sx={{
                  fontSize: 48,
                  fontWeight: 700,
                  letterSpacing: "-.05em",
                  mt: 1.5,
                  lineHeight: 1.2,
                }}
              >
                {approvalRate}
                <Box
                  component="span"
                  sx={{ fontSize: 22, color: "text.secondary", ml: 0.5 }}
                >
                  %
                </Box>
              </Typography>
              <LinearProgress
                aria-label="Porcentaje de tareas aprobadas"
                variant="determinate"
                value={approvalRate}
                color="success"
                sx={{ height: 6, borderRadius: 4, my: 1.5 }}
              />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ lineHeight: 1.7, display: "block" }}
              >
                {ready
                  ? "Todas las tareas han superado la evaluación. El proyecto está listo para su cierre."
                  : `${review.pending.length} tareas pendientes de evaluación.`}
              </Typography>
            </Box>
          </Box>
        </Paper>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0,1fr))",
              md: "repeat(4, minmax(0,1fr))",
            },
            gap: { xs: 1.5, md: 2 },
            mb: 3,
          }}
        >
          {metrics.map((metric) => (
            <Paper
              key={metric.label}
              elevation={0}
              sx={{ ...panel, p: { xs: 1.75, md: 2.5 } }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                gap={1}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: { xs: 12, sm: 14 } }}
                >
                  {metric.label}
                </Typography>
                <Box
                  sx={{
                    color: metric.color,
                    display: { xs: "none", sm: "flex" },
                  }}
                >
                  {metric.icon}
                </Box>
              </Stack>
              <Typography
                sx={{
                  fontSize: { xs: 30, md: 36 },
                  fontWeight: 700,
                  letterSpacing: "-.04em",
                  my: 0.75,
                }}
              >
                {metric.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {metric.note}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0,1fr)",
              lg: "minmax(0,1fr) 350px",
            },
            gap: 3,
            alignItems: "start",
          }}
        >
          <Stack spacing={3} sx={{ minWidth: 0 }}>
            <Paper elevation={0} sx={panel}>
              <Typography
                component="h2"
                variant="h6"
                fontWeight={700}
                sx={{ fontSize: 18, mb: 2.5 }}
              >
                Información del proyecto
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0,1fr))",
                  },
                  gap: 2.5,
                }}
              >
                <Detail
                  icon={<PersonOutlineRounded />}
                  label="Responsable del proyecto"
                  value={owner}
                />
                <Detail
                  icon={<CalendarTodayOutlined />}
                  label="Fecha de creación"
                  value={formatDate(project.date_created)}
                />
                <Detail
                  icon={<CalendarTodayOutlined />}
                  label="Inicio planificado"
                  value={formatDate(project.start_date)}
                />
                <Detail
                  icon={<CalendarTodayOutlined />}
                  label="Entrega planificada"
                  value={formatDate(project.end_date)}
                />
              </Box>
              {!!project.tags?.length && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <Stack direction="row" gap={1} flexWrap="wrap">
                    {project.tags.map((tag, index) => (
                      <Chip
                        size="small"
                        variant="outlined"
                        key={tag.id ?? index}
                        label={tag.name || "Sin nombre"}
                      />
                    ))}
                  </Stack>
                </>
              )}
            </Paper>

            <Paper elevation={0} sx={{ ...panel, p: 0, overflow: "hidden" }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                gap={1}
                sx={{ p: { xs: 2, md: 3 }, pb: 2 }}
              >
                <Box>
                  <Typography
                    component="h2"
                    variant="h6"
                    fontWeight={700}
                    sx={{ fontSize: 18 }}
                  >
                    Tareas aprobadas
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Detalle de los resultados de esta evaluación
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  color="success"
                  variant="outlined"
                  label={review.approved.length}
                />
              </Stack>
              {review.approved.slice(0, 6).map((task) => (
                <Box
                  key={task.id}
                  sx={{
                    borderTop: "1px solid",
                    borderColor: "divider",
                    px: { xs: 2, md: 3 },
                    py: 1.75,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.5,
                  }}
                >
                  <CheckCircleRounded
                    sx={{
                      color: "success.main",
                      fontSize: 20,
                      mt: 0.25,
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {task.name || `Tarea #${task.id}`}
                    </Typography>
                    <Stack
                      direction="row"
                      gap={1.5}
                      flexWrap="wrap"
                      sx={{ mt: 0.5 }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        #{task.id} · Prioridad{" "}
                        {priorities[task.priority ?? ""]?.toLowerCase() ||
                          "sin definir"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Entrega: {formatDate(task.end_date)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {task.files?.length ?? 0} archivos
                      </Typography>
                    </Stack>
                  </Box>
                </Box>
              ))}
              <Box
                sx={{
                  px: { xs: 2, md: 3 },
                  py: 1.5,
                  borderTop: "1px solid",
                  borderColor: "divider",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Mostrando {Math.min(6, review.approved.length)} de{" "}
                  {review.approved.length} tareas
                </Typography>
                <Button
                  onClick={onBack}
                  size="small"
                  endIcon={<ArrowForwardRounded />}
                >
                  Ver evaluación completa
                </Button>
              </Box>
            </Paper>
          </Stack>

          <Stack spacing={2.5}>
            <Paper elevation={0} sx={panel}>
              <Typography
                component="h2"
                variant="h6"
                fontWeight={700}
                sx={{ fontSize: 18 }}
              >
                Documentación y cierre
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1, mb: 2.5, lineHeight: 1.7 }}
              >
                Conserva el resultado de la evaluación y consulta los
                entregables antes de cerrar el proyecto.
              </Typography>
              <Stack spacing={1.25}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<PictureAsPdfRounded />}
                  onClick={onDownload}
                  disabled={downloading || archiving}
                >
                  {downloading ? "Generando PDF…" : "Descargar informe PDF"}
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<FolderOpenRounded />}
                  onClick={onFiles}
                >
                  Consultar evidencias
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<BarChartRounded />}
                  onClick={onCharts}
                >
                  Ver gráficos del proyecto
                </Button>
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <Stack direction="row" gap={1} alignItems="center">
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: 14,
                    bgcolor: "action.hover",
                    color: "text.secondary",
                  }}
                >
                  {project.in_charge?.first_name?.[0] || (
                    <PersonOutlineRounded fontSize="small" />
                  )}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="text.secondary">
                    Responsable
                  </Typography>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ overflowWrap: "anywhere" }}
                  >
                    {owner}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
            <Paper
              elevation={0}
              sx={{
                ...panel,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.035),
              }}
            >
              <ArchiveRounded sx={{ color: "text.secondary", mb: 1 }} />
              <Typography fontWeight={700}>Finalizar el proyecto</Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1, mb: 2, lineHeight: 1.7 }}
              >
                Archiva el proyecto para moverlo a la sección de proyectos
                archivados.
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                startIcon={<ArchiveRounded />}
                onClick={onArchive}
                disabled={!ready || archiving || downloading}
              >
                {archiving ? "Archivando…" : "Archivar proyecto"}
              </Button>
            </Paper>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
