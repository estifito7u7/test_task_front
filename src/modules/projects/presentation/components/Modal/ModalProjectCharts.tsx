import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Dialog,
  Slide,
  Box,
  Grid,
  Card,
  CardHeader,
  CardContent,
  Container,
  useTheme,
  FormControl,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { TransitionProps } from "@mui/material/transitions";
import { forwardRef, useEffect, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import TimelineIcon from "@mui/icons-material/Timeline";
import ChecklistIcon from "@mui/icons-material/Checklist";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import axios from "axios";

const Transition = forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const COLORS = ["#4caf50", "#ff9800", "#2196f3", "#e91e63"];

interface Props {
  project: ProjectModel;
  onClose?: () => void;
}

export default function ModalProjectCharts({ onClose, project }: Props) {
  const theme = useTheme();
  const [dataStatus, setDataStatus] = useState([]);
  const [dataPriority, setDataPriority] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [interval, setInterval] = useState<"day" | "week" | "month">("month");

  useEffect(() => {
    axios
      .get(`http://127.0.0.1:8000/api/projects/${project.id}/tasks/status-summary/`)
      .then((res) => setDataStatus(res.data));
    axios
      .get(`http://127.0.0.1:8000/api/projects/${project.id}/tasks/priority-summary/`)
      .then((res) => setDataPriority(res.data));
    axios
      .get(`http://127.0.0.1:8000/api/projects/${project.id}/tasks/activity-over-time/`, {
        params: { interval },
      })
      .then((res) => setActivityData(res.data));
  }, [interval, project.id]);

  const handleIntervalChange = (
    event: React.MouseEvent<HTMLElement>,
    newInterval: "day" | "week" | "month" | null
  ) => {
    if (newInterval !== null) setInterval(newInterval);
  };

  return (
    <Dialog fullScreen open={true} onClose={onClose} TransitionComponent={Transition}>
      <AppBar sx={{ position: "relative", bgcolor: theme.palette.primary.main }}>
        <Toolbar >
          <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
            Gráficos del proyecto: {project.name}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1, py: 4, bgcolor: theme.palette.background.default }}>
        <Container maxWidth="xl">
          <Typography variant="h4" gutterBottom>
            Dashboard de Proyecto
          </Typography>

          {/* KPI Cards */}
          <Grid container spacing={3} mb={2}>
            {[
              { icon: <ChecklistIcon />, label: "Total Tareas", value: dataStatus.reduce((acc, cur) => acc + cur.value, 0) },
              {
                icon: <TaskAltIcon />,
                label: "Completadas",
                value:
                  dataStatus.find((d) => d.name.toLowerCase().includes("completed"))?.value || 0,
              },
              {
                icon: <TimelineIcon />,
                label: "En Progreso",
                value:
                  dataStatus.find((d) => d.name.toLowerCase().includes("progress"))?.value || 0,
              },
              {
                icon: <PriorityHighIcon />,
                label: "Pendientes",
                value:
                  dataStatus.find((d) => d.name.toLowerCase().includes("pending"))?.value || 0,
              },
            ].map((item, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card sx={{ bgcolor: theme.palette.grey[100], p: 1 }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" gap={1}>
                      {item.icon}
                      <Typography variant="subtitle1" color="textSecondary">
                        {item.label}
                      </Typography>
                    </Box>
                    <Typography variant="h4" sx={{ mt: 1 }}>
                      {item.value}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Gráficas */}
          <Grid container spacing={3}>
            {/* Barras por estado */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Tareas por Estado" />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dataStatus}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill={theme.palette.primary.main} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Barras por prioridad */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Tareas por Prioridad" />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dataPriority}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill={theme.palette.secondary.main} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* PieChart de estado */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Distribución por Estado (Pie)" />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={dataStatus}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={100}
                        label
                      >
                        {dataStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Actividad en el tiempo con selector moderno */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader
                  title="Actividad en el Tiempo"
                  action={
                    <ToggleButtonGroup
                      value={interval}
                      exclusive
                      onChange={handleIntervalChange}
                      size="small"
                      sx={{ mr: 2 }}
                      color="primary"
                      aria-label="selector de intervalo"
                    >
                      <ToggleButton value="day">Día</ToggleButton>
                      <ToggleButton value="week">Semana</ToggleButton>
                      <ToggleButton value="month">Mes</ToggleButton>
                    </ToggleButtonGroup>
                  }
                />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={activityData}>
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="tasks"
                        stroke={theme.palette.primary.main}
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Dialog>
  );
}
