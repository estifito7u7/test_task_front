import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Collapse from "@mui/material/Collapse";
import IconButton, { IconButtonProps } from "@mui/material/IconButton";
import { styled } from "@mui/material/styles";
import { useEffect, useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import tasksService from "@/modules/projects/composition/tasksService";
import { notify } from "@/core/ui/components/NotifyToast";
import { formatDateTimeCR } from "@/core/utils/dateTime";
import { Chip, Grid, Paper, Stack } from "@mui/material";
import AddTaskOutlinedIcon from "@mui/icons-material/AddTaskOutlined";
import { alpha } from "@mui/material/styles";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  TaskHistoryModel,
  TaskHistorySnapshot,
} from "@/modules/projects/domain/models/TaskHistoryModel";

interface Props {
  project: ProjectModel;
}

interface ExpandMoreProps extends IconButtonProps {
  expand: boolean;
}

const historyFields = [
  { key: "id", label: "ID", width: 70 },
  { key: "column_name", label: "Columna", width: 130 },
  { key: "position", label: "Posición", width: 90 },
  { key: "name", label: "Nombre", width: 180 },
  { key: "description", label: "Descripción", width: 220 },
  { key: "content", label: "Contenido", width: 250 },
  { key: "status", label: "Estado", width: 120 },
  { key: "priority", label: "Prioridad", width: 100 },
  { key: "date_created", label: "Creada", width: 165 },
  { key: "start_date", label: "Inicio", width: 165 },
  { key: "end_date", label: "Vencimiento", width: 165 },
  { key: "duration", label: "Duración", width: 100 },
  { key: "progress", label: "Progreso", width: 100 },
  { key: "is_evidence", label: "Evidencia", width: 110 },
  { key: "active", label: "Activa", width: 85 },
  { key: "open", label: "Abierta", width: 85 },
  { key: "project_name", label: "Proyecto", width: 150 },
  { key: "parent", label: "Tarea padre", width: 170 },
  { key: "in_charge", label: "Responsable", width: 200 },
  { key: "assign", label: "Asignados", width: 230 },
  { key: "tags", label: "Etiquetas", width: 190 },
  { key: "dependencies", label: "Dependencias", width: 220 },
] as const;

const historyStatusLabels: Record<string, string> = {
  Created: "Por hacer",
  In_Progress: "En progreso",
  Completed: "Completada",
};

const historyPriorityLabels: Record<string, string> = {
  High: "Alta",
  Medium: "Media",
  Low: "Baja",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const historyEntityLabel = (value: Record<string, unknown>) => {
  const name = typeof value.name === "string" ? value.name : undefined;
  const personName = [value.first_name, value.last_name]
    .filter((part): part is string => typeof part === "string" && !!part)
    .join(" ");
  const label = name || personName || value.email || value.id || "Elemento";
  const status =
    typeof value.status === "string"
      ? historyStatusLabels[value.status] || value.status
      : undefined;
  return [String(label), status].filter(Boolean).join(" · ");
};

const formatHistoryValue = (key: string, value: unknown): string => {
  if (value === undefined) return "No registrado";
  if (value === null || value === "") return "Sin dato";
  if (Array.isArray(value)) {
    return value.length
      ? value
          .map((item) =>
            isRecord(item) ? historyEntityLabel(item) : String(item),
          )
          .join(", ")
      : "Ninguno";
  }
  if (isRecord(value)) {
    return historyEntityLabel(value);
  }
  if (key === "status") {
    return historyStatusLabels[String(value)] || String(value);
  }
  if (key === "priority") {
    return historyPriorityLabels[String(value)] || String(value);
  }
  if (key === "start_date" || key === "end_date" || key === "date_created") {
    return formatDateTimeCR(String(value));
  }
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (key === "progress") return `${value}%`;
  return String(value);
};

const historyColumns: GridColDef[] = historyFields.map(
  ({ key, label, width }) => ({
    field: key,
    headerName: label,
    width,
  }),
);

const getHistoryColumns = (before?: TaskHistorySnapshot): GridColDef[] =>
  historyColumns.map((column) => ({
    ...column,
    renderCell: (params) => {
      const value: unknown = params.value;
      const oldValue = before?.[params.field];
      const changed = JSON.stringify(value) !== JSON.stringify(oldValue);
      const displayValue = formatHistoryValue(params.field, value);

      return (
        <Box
          title={displayValue}
          sx={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            px: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            bgcolor: changed ? "primary.light" : "transparent",
          }}
        >
          <Typography
            variant="body2"
            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {displayValue}
          </Typography>
        </Box>
      );
    },
  }));

const ExpandMore = styled((props: ExpandMoreProps) => {
  const { expand, ...other } = props;
  void expand;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  marginLeft: "auto",
  transform: !expand ? "rotate(0deg)" : "rotate(180deg)",
  transition: theme.transitions.create("transform", {
    duration: theme.transitions.duration.shortest,
  }),
}));

const TaskTab = ({ project }: Props) => {
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
  const [history, setHistory] = useState<TaskHistoryModel[]>([]);

  const handleExpandClick = (taskId: number) => {
    setExpandedTaskId((prev) => (prev === taskId ? null : taskId));
  };

  const getTaskHistory = async (id: number) => {
    try {
      const history = await tasksService.getTaskHistory(id);
      setHistory(history);
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  const creation = history.find((item) => item.change_type === "create");
  const changes = history.filter((item) => item.change_type !== "create");

  const changeLabels: Record<string, string> = {
    move: "Tarea movida",
    edit: "Tarea actualizada",
    duplicate: "Tarea duplicada",
    move_project: "Tarea movida de proyecto",
    toggle_evidence: "Evidencia actualizada",
  };

  useEffect(() => {
    if (expandedTaskId) {
      getTaskHistory(expandedTaskId);
    }
  }, [expandedTaskId]);

  return (
    <Box
      sx={{
        height: "100%",
        overflow: "auto",
        p: { xs: 1, md: 1.5 },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        backgroundColor: "background.default",
      }}
    >
      {project.columns!.map((column) =>
        column.tasks!.map((task) => {
          const isExpanded = expandedTaskId === task.id;

          return (
            <Card key={task.id} sx={{ mb: 2, borderRadius: 2.5 }}>
              <CardContent>
                <Typography variant="h6">{task.name}</Typography>
                <Typography variant="body2">{task.description}</Typography>
              </CardContent>
              <CardActions>
                <ExpandMore
                  expand={isExpanded}
                  onClick={() => handleExpandClick(task.id!)}
                  aria-expanded={isExpanded}
                  aria-label="show more"
                >
                  <ExpandMoreIcon />
                </ExpandMore>
              </CardActions>
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <CardContent>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    sx={{ mb: 2 }}
                  >
                    Registro de actividad
                  </Typography>

                  {creation && (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        mb: 2.5,
                        borderRadius: 2.5,
                        borderColor: "divider",
                        bgcolor: (theme) =>
                          alpha(theme.palette.success.main, 0.06),
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        alignItems={{ xs: "flex-start", sm: "center" }}
                        spacing={1.5}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 2,
                            color: "success.main",
                            bgcolor: (theme) =>
                              alpha(theme.palette.success.main, 0.12),
                            flexShrink: 0,
                          }}
                        >
                          <AddTaskOutlinedIcon />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography fontWeight={700}>Tarea creada</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {creation.timestamp
                              ? `Creada el ${formatDateTimeCR(creation.timestamp)}`
                              : "Se registró la creación de esta tarea."}
                          </Typography>
                        </Box>
                        <Stack direction="row" gap={0.75} flexWrap="wrap">
                          {creation.after_data?.column_name && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`Columna: ${creation.after_data.column_name}`}
                            />
                          )}
                          {creation.after_data?.status && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`Estado: ${historyStatusLabels[creation.after_data.status] || creation.after_data.status}`}
                            />
                          )}
                          {creation.after_data?.priority && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`Prioridad: ${historyPriorityLabels[creation.after_data.priority] || creation.after_data.priority}`}
                            />
                          )}
                        </Stack>
                      </Stack>
                    </Paper>
                  )}

                  <Typography
                    variant="subtitle2"
                    fontWeight={700}
                    sx={{ mb: 1.5 }}
                  >
                    Movimientos y cambios
                  </Typography>
                  {changes.length > 0 ? (
                    <Box>
                      {changes.map((h, index) => (
                        <Box key={h.id ?? index} sx={{ mb: 4 }}>
                          <Typography
                            sx={{ textAlign: "center", mb: 2 }}
                            variant="h6"
                          >
                            {changeLabels[h.change_type || ""] ||
                              "Cambio registrado"}
                            {h.timestamp
                              ? ` · ${formatDateTimeCR(h.timestamp)}`
                              : ""}
                          </Typography>

                          <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                              <Paper sx={{ height: 320, width: "100%", p: 2 }}>
                                <Typography
                                  variant="h6"
                                  sx={{ textAlign: "center", mb: 2 }}
                                >
                                  Datos anteriores
                                </Typography>
                                <DataGrid
                                  rows={[h.before_data ?? {}]}
                                  getRowId={(row) =>
                                    row.id ?? `before-${h.id ?? index}`
                                  }
                                  columns={getHistoryColumns(h.before_data)}
                                  hideFooter
                                  getRowHeight={() => "auto"}
                                  getEstimatedRowHeight={() => 120}
                                  sx={{ border: 0 }}
                                />
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <Paper sx={{ height: 320, width: "100%", p: 2 }}>
                                <Typography
                                  variant="h6"
                                  sx={{ textAlign: "center", mb: 2 }}
                                >
                                  Datos actuales
                                </Typography>
                                <DataGrid
                                  rows={[h.after_data ?? {}]}
                                  getRowId={(row) =>
                                    row.id ?? `after-${h.id ?? index}`
                                  }
                                  columns={getHistoryColumns(h.before_data)}
                                  hideFooter
                                  getRowHeight={() => "auto"}
                                  getEstimatedRowHeight={() => 120}
                                  sx={{ border: 0 }}
                                />
                              </Paper>
                            </Grid>
                          </Grid>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography color="text.secondary" sx={{ py: 1 }}>
                      No hay más acciones registradas para esta tarea.
                    </Typography>
                  )}
                </CardContent>
              </Collapse>
            </Card>
          );
        }),
      )}
    </Box>
  );
};

export default TaskTab;
