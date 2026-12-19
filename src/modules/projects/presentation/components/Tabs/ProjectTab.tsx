import {
  Box,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import TimelapseRoundedIcon from "@mui/icons-material/TimelapseRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import PersonOffOutlinedIcon from "@mui/icons-material/PersonOffOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import { useEffect, useMemo, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import usersService from "@/modules/projects/composition/usersService";
import { formatDateCR } from "@/core/utils/dateTime";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";

interface Props {
  project: ProjectModel;
}
const priorityLabel = (priority?: string) =>
  ({
    high: "Alta",
    alta: "Alta",
    medium: "Media",
    media: "Media",
    low: "Baja",
    baja: "Baja",
  })[priority?.toLowerCase() || ""] ||
  priority ||
  "Sin definir";
const date = (value?: string) => (value ? formatDateCR(value) : "—");
const panel = {
  p: { xs: 2.5, md: 3 },
  borderRadius: 3,
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  boxShadow: "none",
};

export default function ProjectTab({ project }: Props) {
  const theme = useTheme();
  const [users, setUsers] = useState<UserModel[]>([]);
  const memberIds = useMemo(
    () => [
      ...new Set([
        ...(project.assign ?? []),
        ...(project.permissions ?? [])
          .map((permission) => permission.user)
          .filter((id): id is number => id != null),
        ...(project.in_charge?.id != null ? [project.in_charge.id] : []),
      ]),
    ],
    [project.assign, project.permissions, project.in_charge?.id],
  );
  useEffect(() => {
    let cancelled = false;
    usersService
      .getUsers()
      .then((result) => {
        if (!cancelled) setUsers(result);
      })
      .catch(() => {
        if (!cancelled) setUsers([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const tasks = (project.columns || []).flatMap((column) => column.tasks || []);
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const inProgress = tasks.filter(
    (task) => task.status === "In_Progress",
  ).length;
  const pending = tasks.filter((task) => task.status === "Created").length;
  const high = tasks.filter(
    (task) => priorityLabel(task.priority) === "Alta",
  ).length;
  const overdue =
    project.overdue_tasks ??
    tasks.filter((task) => {
      const endDate = task.end_date ? Date.parse(task.end_date) : Number.NaN;
      return (
        Number.isFinite(endDate) &&
        endDate < Date.now() &&
        task.status !== "Completed"
      );
    }).length;
  const unassigned = tasks.filter((task) => !task.assign?.length).length;
  const evidence = tasks.filter((task) => task.is_evidence).length;
  const assigned = memberIds.length;
  const members = users.filter((member) => memberIds.includes(member.id));
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const priority = priorityLabel(project.priority);
  const priorityColor =
    priority === "Alta"
      ? "error"
      : priority === "Media"
        ? "warning"
        : priority === "Baja"
          ? "success"
          : "default";
  const metrics = [
    {
      label: "Completadas",
      value: completed,
      icon: <TaskAltRoundedIcon />,
      color: theme.palette.success.main,
    },
    {
      label: "En progreso",
      value: inProgress,
      icon: <TimelapseRoundedIcon />,
      color: theme.palette.warning.main,
    },
    {
      label: "Pendientes",
      value: pending,
      icon: <RadioButtonUncheckedRoundedIcon />,
      color: theme.palette.text.secondary,
    },
    {
      label: "Alta prioridad",
      value: high,
      icon: <FlagOutlinedIcon />,
      color: theme.palette.error.main,
    },
    {
      label: "Tareas vencidas",
      value: overdue,
      icon: <WarningAmberRoundedIcon />,
      color: theme.palette.error.main,
    },
    {
      label: "Sin asignar",
      value: unassigned,
      icon: <PersonOffOutlinedIcon />,
      color: theme.palette.warning.main,
    },
    {
      label: "Con evidencia",
      value: evidence,
      icon: <FactCheckOutlinedIcon />,
      color: theme.palette.info.main,
    },
    {
      label: "Usuarios asignados",
      value: assigned,
      icon: <GroupOutlinedIcon />,
      color: theme.palette.secondary.main,
    },
  ];
  const responsible = project.in_charge
    ? `${project.in_charge.first_name || ""} ${project.in_charge.last_name || ""}`.trim()
    : "—";
  return (
    <Stack spacing={2}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1.8fr) minmax(0, 1fr)",
          },
          gap: 3,
        }}
      >
        <Paper elevation={0} sx={panel}>
          <Stack direction="row" spacing={2} alignItems="center">
            <ProtectedAvatar
              variant="rounded"
              source={project.photo}
              alt={project.name}
              sx={{
                width: { xs: 64, sm: 80 },
                height: { xs: 64, sm: 80 },
                borderRadius: 3,
                bgcolor: "action.selected",
                color: "secondary.main",
                fontSize: 30,
                fontWeight: 600,
              }}
            >
              {project.name?.[0]?.toUpperCase() || "P"}
            </ProtectedAvatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="overline" color="text.secondary">
                PROYECTO
              </Typography>
              <Typography
                component="h2"
                variant="h5"
                sx={{
                  fontSize: { xs: 23, md: 28 },
                  overflowWrap: "anywhere",
                  mb: 1,
                }}
              >
                {project.name}
              </Typography>
              <Stack direction="row" gap={1} flexWrap="wrap">
                <Chip
                  size="small"
                  variant="outlined"
                  color={project.active ? "success" : "default"}
                  label={project.active ? "Activo" : "Inactivo"}
                />
                <Chip
                  size="small"
                  variant="outlined"
                  color={priorityColor}
                  label={`Prioridad: ${priority}`}
                />
              </Stack>
            </Box>
          </Stack>
          <Divider sx={{ my: 2.5 }} />
          <Typography variant="overline" color="text.secondary">
            DESCRIPCIÓN
          </Typography>
          <Typography
            variant="body1"
            sx={{ mt: 0.75, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {project.description || "Sin descripción"}
          </Typography>
        </Paper>
        <Paper
          elevation={0}
          sx={{ ...panel, display: "flex", flexDirection: "column" }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            gap={1}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              Avance del proyecto
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              color={project.active ? "success" : "default"}
              label={project.active ? "Activo" : "Inactivo"}
            />
          </Stack>
          <Typography
            sx={{
              fontSize: 48,
              fontWeight: 600,
              letterSpacing: "-.05em",
              lineHeight: 1.3,
              mt: 2,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {progress}
            <Box
              component="span"
              sx={{ fontSize: 24, ml: 0.5, color: "text.secondary" }}
            >
              %
            </Box>
          </Typography>
          <LinearProgress
            aria-label="Progreso del proyecto"
            variant="determinate"
            value={progress}
            sx={{
              height: 8,
              borderRadius: 8,
              mt: 1,
              bgcolor: "action.selected",
              "& .MuiLinearProgress-bar": { borderRadius: 8 },
            }}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            {completed} de {tasks.length} tareas completadas
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="body2" color="text.secondary">
              Total de tareas
            </Typography>
            <Typography variant="h6" fontWeight={600}>
              {tasks.length}
            </Typography>
          </Stack>
        </Paper>
      </Box>
      <Box>
        <Typography
          component="h2"
          variant="subtitle1"
          fontWeight={600}
          sx={{ mb: 1.5 }}
        >
          Resumen del trabajo
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(auto-fit, minmax(175px, 1fr))",
            },
            gap: 2,
          }}
        >
          {metrics.map((metric) => (
            <Paper key={metric.label} elevation={0} sx={{ ...panel, p: 2.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2,
                  bgcolor: alpha(metric.color, 0.1),
                  color: metric.color,
                  mb: 2,
                }}
              >
                {metric.icon}
              </Box>
              <Typography
                sx={{
                  fontSize: 32,
                  lineHeight: 1.2,
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                  mb: 0.75,
                }}
              >
                {metric.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {metric.label}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Box>
      <Paper elevation={0} sx={panel}>
        <Typography
          component="h2"
          variant="subtitle1"
          fontWeight={600}
          sx={{ mb: 2.5 }}
        >
          Detalles del proyecto
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
              xl: "repeat(4, minmax(0, 1fr))",
            },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              RESPONSABLE
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              gap={1.25}
              sx={{ mt: 1 }}
            >
              <ProtectedAvatar
                source={project.in_charge?.photo}
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: "action.selected",
                  color: "secondary.main",
                  fontSize: 14,
                }}
              >
                {responsible[0]}
              </ProtectedAvatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {responsible}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {project.in_charge?.email}
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              FECHAS DEL PROYECTO
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Inicio:{" "}
              <Box component="span" fontWeight={600}>
                {date(project.start_date)}
              </Box>
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Fin:{" "}
              <Box component="span" fontWeight={600}>
                {date(project.end_date)}
              </Box>
            </Typography>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              CÓDIGO DEL PROYECTO
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 1,
                fontFamily: "ui-monospace, Consolas, monospace",
                fontWeight: 600,
                letterSpacing: ".04em",
                overflowWrap: "anywhere",
              }}
            >
              {project.code || "—"}
            </Typography>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              FECHA DE CREACIÓN
            </Typography>
            <Typography variant="body2" fontWeight={600} sx={{ mt: 1 }}>
              {date(project.date_created)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              ÚLTIMA ACTUALIZACIÓN
            </Typography>
            <Typography variant="body2" fontWeight={600} sx={{ mt: 1 }}>
              {date(project.updated_at || undefined)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              PLANTILLA
            </Typography>
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{ mt: 1, overflowWrap: "anywhere" }}
            >
              {project.template || "—"}
            </Typography>
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              ORGANIZACIÓN
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
              <Chip
                size="small"
                variant="outlined"
                label={`Columnas: ${project.columns?.length || 0}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Con tareas: ${(project.columns || []).filter((column) => column.tasks?.length).length}`}
              />
            </Stack>
          </Box>
        </Box>
        <Divider sx={{ my: 2.5 }} />
        <Typography variant="overline" color="text.secondary">
          ETIQUETAS
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
          {project.tags?.length ? (
            project.tags.map((tag, index) => (
              <Chip
                key={tag.id ?? `${tag.name}-${index}`}
                size="small"
                label={tag.name || "Etiqueta"}
                sx={{
                  bgcolor: tag.color ? alpha(tag.color, 0.14) : undefined,
                  borderColor: tag.color || undefined,
                }}
                variant="outlined"
              />
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              Este proyecto todavía no tiene etiquetas.
            </Typography>
          )}
        </Stack>
        <Divider sx={{ my: 2.5 }} />
        <Typography variant="overline" color="text.secondary">
          MIEMBROS DEL PROYECTO
        </Typography>
        {members.length ? (
          <Box
            sx={{
              mt: 1.5,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(auto-fit, minmax(240px, 1fr))",
              },
              gap: 1.25,
            }}
          >
            {members.map((member) => {
              const name =
                `${member.first_name || ""} ${member.last_name || ""}`.trim() ||
                member.email;
              return (
                <Paper
                  key={member.id}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 2.5,
                    bgcolor: "background.default",
                    borderColor: "divider",
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.25}>
                    <ProtectedAvatar
                      source={member.photo}
                      alt={name}
                      sx={{ width: 40, height: 40, fontSize: 13 }}
                    >
                      {member.first_name?.[0]}
                      {member.last_name?.[0]}
                    </ProtectedAvatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {member.email || "Integrante del proyecto"}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              );
            })}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No se pudo cargar la lista de miembros. El proyecto registra{" "}
            {assigned} {assigned === 1 ? "integrante" : "integrantes"}.
          </Typography>
        )}
      </Paper>
    </Stack>
  );
}
