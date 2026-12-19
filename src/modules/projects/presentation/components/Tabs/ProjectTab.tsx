import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { Card, Chip, Divider, Stack, Paper } from "@mui/material";
import { formatDateCR } from "@/core/utils/dateTime";
interface Props {
  project: ProjectModel;
}

const getPriorityStyles = (priority?: string) => {
  if (priority === "Alta") {
    return { bg: "error.main", fg: "error.contrastText" };
  }
  if (priority === "Media") {
    return { bg: "warning.main", fg: "warning.contrastText" };
  }
  return { bg: "success.main", fg: "success.contrastText" };
};

const ProjectTab = ({ project }: Props) => {
  const allTasks = (project.columns || []).flatMap((column) => column.tasks || []);
  const totalTasks = project.columns?.reduce(
    (acc, column) => acc + (column.tasks?.length || 0),
    0
  );
  const completedTasks = allTasks.filter((task) => task.status === "Completed").length;
  const inProgressTasks = allTasks.filter((task) => task.status === "In_Progress").length;
  const createdTasks = allTasks.filter((task) => task.status === "Created").length;
  const highPriorityTasks = allTasks.filter((task) => task.priority === "Alta").length;
  const assignedUsers = new Set(
    allTasks.flatMap((task) => task.assign || [])
  ).size;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const priorityStyles = getPriorityStyles(project.priority);

  return (
    <Box
      sx={{
        height: "100%",
        width: "100%",
      }}
    >
      <Card
        elevation={0}
        sx={{
          width: "100%",
          height: "100%",
          borderRadius: 3,
          p: { xs: 1.5, md: 2.5 },
          boxShadow: "none",
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.default",
          overflow: "auto",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr 1fr" },
            gap: 1.5,
            alignItems: "stretch",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
              boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
            }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 1.5 }}>
              {project.photo ? (
                <img
                  src={project.photo}
                  alt="Project"
                  style={{
                    width: 92,
                    height: 92,
                    borderRadius: 20,
                    objectFit: "cover",
                    border: "2px solid rgba(255,255,255,0.5)",
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: 92,
                    height: 92,
                    borderRadius: 20,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "action.hover",
                    fontWeight: 800,
                    fontSize: 28,
                  }}
                >
                  {project.name?.charAt(0)?.toUpperCase() || "P"}
                </Box>
              )}
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {project.name}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                  <Chip
                    label={project.active ? "Activo" : "Inactivo"}
                    color={project.active ? "success" : "error"}
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    label={`Prioridad: ${project.priority || "-"}`}
                    sx={{
                      bgcolor: priorityStyles.bg,
                      color: priorityStyles.fg,
                      fontWeight: 700,
                    }}
                  />
                </Stack>
              </Box>
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="body2" color="text.secondary">
              {project.description || "Sin descripción"}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
              boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Fecha de creación
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              {project.date_created ? formatDateCR(project.date_created) : "-"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Template
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {project.template || "-"}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
              boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Estado
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: project.active ? "success.main" : "error.main", mb: 1 }}
            >
              {project.active ? "Activo" : "Inactivo"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total de tareas
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 900 }}>
              {totalTasks}
            </Typography>
          </Paper>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
            gap: 1.5,
            mb: 1.5,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Responsable
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>
              {project.in_charge
                ? `${project.in_charge.first_name || ""} ${project.in_charge.last_name || ""}`.trim()
                : "-"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {project.in_charge?.email || ""}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Fechas del proyecto
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Inicio: {project.start_date ? formatDateCR(project.start_date) : "-"}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Fin: {project.end_date ? formatDateCR(project.end_date) : "-"}
            </Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Código / Progreso
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Código: {project.code || "-"}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Progreso: {progressPercent}%
            </Typography>
          </Paper>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          <Chip label={`Completadas: ${completedTasks}`} color="success" variant="outlined" />
          <Chip label={`En progreso: ${inProgressTasks}`} color="warning" variant="outlined" />
          <Chip label={`Pendientes: ${createdTasks}`} color="default" variant="outlined" />
          <Chip label={`Alta prioridad: ${highPriorityTasks}`} color="error" variant="outlined" />
          <Chip label={`Usuarios asignados: ${assignedUsers}`} color="primary" variant="outlined" />
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip label="Resumen" variant="outlined" />
          <Chip label={`Columnas: ${project.columns?.length || 0}`} variant="outlined" />
          <Chip
            label={`Con tareas: ${
              project.columns?.reduce((acc, c) => acc + ((c.tasks?.length || 0) > 0 ? 1 : 0), 0) || 0
            }`}
            variant="outlined"
          />
        </Stack>
      </Card>
    </Box>
  );
};

export default ProjectTab;
