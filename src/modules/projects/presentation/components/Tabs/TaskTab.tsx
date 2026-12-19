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
import tasksService from "@/modules/projects/application/services/TasksService";
import { notify } from "@/core/ui/components/NotifyToast";
import { TaskHistoryModel } from "@/modules/projects/domain/models/TaskHistoryModel";
import { Grid, Paper } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

interface Props {
  project: ProjectModel;
}

interface ExpandMoreProps extends IconButtonProps {
  expand: boolean;
}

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

  useEffect(() => {
    if (expandedTaskId) {
      getTaskHistory(expandedTaskId);
    }
  }, [expandedTaskId]);

  const baseColumns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "column_name", headerName: "Columna", width: 100 },
    { field: "position", headerName: "Position", width: 70 },
    { field: "name", headerName: "Nombre", width: 100 },
    { field: "description", headerName: "Descripcion", width: 150 },
    { field: "status", headerName: "Estado", width: 120 },
    { field: "priority", headerName: "Prioridad", width: 100 },
  ];
  const generateColumns = (before: Record<string, unknown>): GridColDef[] => {
    return baseColumns.map((col) => ({
      ...col,
      renderCell: (params) => {
        const currentValue = params.value;
        const oldValue = before?.[params.field];
        const isChanged = currentValue !== oldValue;
  
        return (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              bgcolor: isChanged ? "primary.light" : "transparent",
              display: "flex",
              alignItems: "center",
              px: 1, // horizontal padding
            }}
          >
            {String(currentValue)}
          </Box>
        );
      },
    }));
  };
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
                  <Typography sx={{ marginBottom: 2 }}>
                    Movimientos de la tarea:
                  </Typography>

                  {history.length > 0 ? (
                    <Box>
                      {history.map((h, index) => (
                        <Box key={index} sx={{ mb: 4 }}>
                          <Typography
                            sx={{ textAlign: "center", mb: 2 }}
                            variant="h6"
                          >
                            {h.change_type === "move" &&
                              `Movimiento de tarea realizado ${h.timestamp}`}
                            {h.change_type === "edit" &&
                              `Editado de tarea realizado ${h.timestamp}`}
                            {h.change_type === "duplicate" && "Duplicar tarea"}
                            {h.change_type === "move_project" &&
                              "Mover tarea de proyecto"}
                          </Typography>

                          <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                              <Paper sx={{ height: 250, width: "100%", p: 2 }}>
                                <Typography
                                  variant="h6"
                                  sx={{ textAlign: "center", mb: 2 }}
                                >
                                  Datos anteriores
                                </Typography>
                                <DataGrid
                                  rows={[h.before_data]}
                                  getRowId={(row) => row.id || `before-${index}`}
                                  columns={baseColumns}
                                  hideFooter
                                  sx={{ border: 0 }}
                                />
                              </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <Paper sx={{ height: 250, width: "100%", p: 2 }}>
                                <Typography
                                  variant="h6"
                                  sx={{ textAlign: "center", mb: 2 }}
                                >
                                  Datos actuales
                                </Typography>
                                <DataGrid
                                  rows={[h.after_data]}
                                  columns={generateColumns(h.before_data)}
                                  hideFooter
                                  sx={{ border: 0 }}
                                />
                              </Paper>
                            </Grid>
                          </Grid>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography sx={{ marginBottom: 2 }}>
                      No hay movimientos en esta tarea
                    </Typography>
                  )}
                </CardContent>
              </Collapse>
            </Card>
          );
        })
      )}
    </Box>
  );
};

export default TaskTab;
