import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import HistoryIcon from "@mui/icons-material/History";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import workspaceProjectsService from "../../composition/workspaceProjectsService";
import type { ProjectDetailsModel } from "../../domain/models/ProjectDetailsModel";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import { formatDateCR, formatDateTimeCR } from "@/core/utils/dateTime";

type Props = {
  projectId: number | null;
  projectName: string;
  onClose: () => void;
  onOpenProject: (id: number) => void;
};

function formatDate(value: string | null, withTime = false) {
  if (!value) return "Sin registro";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Sin registro";
  return withTime ? formatDateTimeCR(value) : formatDateCR(value);
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ProjectFocusDetailsDialog({
  projectId,
  projectName,
  onClose,
  onOpenProject,
}: Props) {
  const [details, setDetails] = useState<ProjectDetailsModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (projectId === null) return;
    const controller = new AbortController();
    setDetails(null);
    setError(false);
    setLoading(true);
    workspaceProjectsService
      .getProjectDetails(projectId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setDetails(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [projectId, reload]);

  const project = details?.project;
  return (
    <Dialog
      open={projectId !== null}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="focus-project-title"
      PaperProps={{ sx: { borderRadius: 3, maxHeight: "min(90dvh, 900px)" } }}
    >
      <Box
        sx={{
          px: { xs: 2.5, md: 3.5 },
          pt: 3,
          pb: 2.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: "primary.main",
              fontSize: 10,
              fontWeight: 750,
              letterSpacing: ".16em",
            }}
          >
            ENFOQUE / DETALLES DEL PROYECTO
          </Typography>
          <Typography
            id="focus-project-title"
            component="h2"
            sx={{
              fontSize: { xs: 22, md: 25 },
              fontWeight: 750,
              letterSpacing: "-.04em",
              mt: 0.75,
              overflowWrap: "anywhere",
            }}
          >
            {project?.name ?? projectName}
          </Typography>
          {project?.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {project.description}
            </Typography>
          )}
        </Box>
        <IconButton
          onClick={onClose}
          aria-label="Cerrar detalles"
          sx={{ border: "1px solid", borderColor: "divider" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ px: { xs: 2.5, md: 3.5 }, py: 3 }}>
        {loading ? (
          <Stack
            spacing={2}
            role="status"
            aria-label="Cargando detalles del proyecto"
          >
            <Skeleton height={100} variant="rounded" />
            <Skeleton height={220} variant="rounded" />
          </Stack>
        ) : error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => setReload((value) => value + 1)}
              >
                Reintentar
              </Button>
            }
          >
            No se pudieron cargar los detalles.
          </Alert>
        ) : project && details ? (
          <Stack spacing={3}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(4, minmax(0, 1fr))",
                },
                gap: 1.5,
              }}
            >
              {[
                {
                  label: "Avance",
                  value: `${project.progress}%`,
                  detail: `${project.completedTasks} de ${project.totalTasks} tareas`,
                },
                {
                  label: "Vencidas",
                  value: project.overdueTasks,
                  detail: "tareas pendientes",
                },
                {
                  label: "Próxima entrega",
                  value: formatDate(project.nextDueDate ?? project.endDate),
                  detail: project.nextDueDate
                    ? "tarea programada"
                    : "fecha del proyecto",
                },
                {
                  label: "Participantes",
                  value: details.participants.length,
                  detail: "personas en el equipo",
                },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2.5,
                    minWidth: 0,
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: item.label === "Próxima entrega" ? 15 : 23,
                      fontWeight: 750,
                      lineHeight: 1.3,
                      mt: 0.5,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.detail}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
                sx={{ mb: 0.75 }}
              >
                <Typography variant="body2" fontWeight={700}>
                  Progreso del proyecto
                </Typography>
                <Typography variant="body2" fontWeight={700}>
                  {project.progress}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={project.progress}
                sx={{ height: 7, borderRadius: 8 }}
              />
              <Stack direction="row" gap={2} flexWrap="wrap" sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Inicio: {formatDate(project.startDate)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Entrega: {formatDate(project.endDate)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Última actualización: {formatDate(project.updatedAt, true)}
                </Typography>
              </Stack>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 3,
                alignItems: "start",
              }}
            >
              <Box
                component="section"
                aria-labelledby="focus-participants-title"
              >
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ mb: 1.5 }}
                >
                  <PeopleOutlineIcon color="primary" fontSize="small" />
                  <Typography
                    id="focus-participants-title"
                    component="h3"
                    variant="subtitle1"
                    fontWeight={750}
                  >
                    Participantes
                  </Typography>
                </Stack>
                {details.participants.length ? (
                  <Stack spacing={1}>
                    {details.participants.map((member) => (
                      <Box
                        key={member.id}
                        sx={{
                          p: 1.5,
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: 2.5,
                          display: "flex",
                          gap: 1.25,
                          alignItems: "flex-start",
                        }}
                      >
                        <ProtectedAvatar
                          source={member.photo}
                          alt={member.name}
                          sx={{ width: 38, height: 38, flexShrink: 0 }}
                        >
                          {initials(member.name)}
                        </ProtectedAvatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={0.75}
                            flexWrap="wrap"
                          >
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              sx={{ overflowWrap: "anywhere" }}
                            >
                              {member.name}
                            </Typography>
                            {member.role === "Responsable" && (
                              <Chip
                                size="small"
                                label="Responsable"
                                color="primary"
                                variant="outlined"
                                sx={{ height: 21, fontSize: 10 }}
                              />
                            )}
                          </Stack>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", overflowWrap: "anywhere" }}
                          >
                            {member.email}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ display: "block", mt: 0.75 }}
                          >
                            {member.completedTasks} de {member.assignedTasks}{" "}
                            tareas completadas
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block" }}
                          >
                            {member.lastSeenSource === "login"
                              ? "Último acceso"
                              : "Última actividad"}
                            : {formatDate(member.lastSeenAt, true)}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No hay participantes registrados.
                  </Typography>
                )}
              </Box>
              <Box component="section" aria-labelledby="focus-activity-title">
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ mb: 1.5 }}
                >
                  <HistoryIcon color="primary" fontSize="small" />
                  <Typography
                    id="focus-activity-title"
                    component="h3"
                    variant="subtitle1"
                    fontWeight={750}
                  >
                    Últimos movimientos
                  </Typography>
                </Stack>
                {details.activity.length ? (
                  <Stack spacing={0}>
                    {details.activity.map((movement) => (
                      <Box
                        key={movement.id}
                        sx={{
                          py: 1.5,
                          borderBottom: "1px solid",
                          borderColor: "divider",
                          "&:first-of-type": { pt: 0 },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          gap={1}
                        >
                          <Typography variant="body2" fontWeight={700}>
                            {movement.label}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            {formatDate(movement.occurredAt, true)}
                          </Typography>
                        </Stack>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.25, overflowWrap: "anywhere" }}
                        >
                          {movement.detail}
                          {movement.actor ? ` · ${movement.actor}` : ""}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Todavía no hay movimientos registrados.
                  </Typography>
                )}
              </Box>
            </Box>
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2.5, md: 3.5 },
          py: 2,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <Button onClick={onClose} color="inherit">
          Cerrar
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            if (projectId !== null) onOpenProject(projectId);
          }}
        >
          Abrir proyecto
        </Button>
      </DialogActions>
    </Dialog>
  );
}
