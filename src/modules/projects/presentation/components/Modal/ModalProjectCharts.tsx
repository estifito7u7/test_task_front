import {
  Alert,
  AppBar,
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Container,
  Dialog,
  Grid,
  IconButton,
  Skeleton,
  Slide,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import TimelineIcon from "@mui/icons-material/Timeline";
import ChecklistIcon from "@mui/icons-material/Checklist";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import CalendarViewWeekRoundedIcon from "@mui/icons-material/CalendarViewWeekRounded";
import { TransitionProps } from "@mui/material/transitions";
import { forwardRef, ReactNode, useEffect, useMemo, useState } from "react";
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
  CartesianGrid,
  Legend,
} from "recharts";

import Http from "@/core/api/Http";

const Transition = forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const FALLBACK_COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

interface Props {
  project: ProjectModel;
  onClose?: () => void;
}

type SummaryItem = {
  name: string;
  value: number;
};

type ActivityItem = {
  date: string;
  tasks: number;
};

type ChartPanelProps = {
  title: string;
  subheader: string;
  action?: ReactNode;
  children: ReactNode;
};

function getStatusColor(name: string, index: number) {
  const key = name.toLowerCase();
  if (key.includes("complet")) return "#22c55e";
  if (key.includes("progress") || key.includes("progreso")) return "#f59e0b";
  if (key.includes("pending") || key.includes("pendiente")) return "#ef4444";
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function getPriorityColor(name: string, index: number) {
  const key = name.toLowerCase();
  if (key.includes("high") || key.includes("alta")) return "#ef4444";
  if (key.includes("medium") || key.includes("media")) return "#f59e0b";
  if (key.includes("low") || key.includes("baja")) return "#22c55e";
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function ChartPanel({ title, subheader, action, children }: ChartPanelProps) {
  return (
    <Card
      sx={{
        borderRadius: 3.5,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 10px 24px rgba(15,23,42,0.06)",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minHeight: 390,
      }}
    >
      <CardHeader
        title={title}
        subheader={subheader}
        titleTypographyProps={{ fontWeight: 800, fontSize: "1rem" }}
        subheaderTypographyProps={{ color: "text.secondary", fontSize: "0.82rem" }}
        sx={{
          pb: 0.6,
          "& .MuiCardHeader-action": {
            alignSelf: "center",
            mt: 0,
            mr: 0,
            ml: 1,
          },
        }}
        action={action}
      />
      <CardContent sx={{ flex: 1, pt: 0.8 }}>{children}</CardContent>
    </Card>
  );
}

function EmptyChartState({ title }: { title: string }) {
  return (
    <Box
      sx={{
        height: 300,
        border: "1px dashed",
        borderColor: "divider",
        borderRadius: 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 1,
        color: "text.secondary",
        textAlign: "center",
        px: 2,
      }}
    >
      <InsightsRoundedIcon color="disabled" />
      <Typography variant="body2" sx={{ maxWidth: 320 }}>
        {title}
      </Typography>
    </Box>
  );
}

export default function ModalProjectCharts({ onClose, project }: Props) {
  const theme = useTheme();
  const [dataStatus, setDataStatus] = useState<SummaryItem[]>([]);
  const [dataPriority, setDataPriority] = useState<SummaryItem[]>([]);
  const [activityData, setActivityData] = useState<ActivityItem[]>([]);
  const [interval, setInterval] = useState<"day" | "week" | "month">("month");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!project.id) {
      return;
    }

    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [statusRes, priorityRes, activityRes] = await Promise.all([
          Http.get(`/api/projects/${project.id}/tasks/status-summary/`),
          Http.get(`/api/projects/${project.id}/tasks/priority-summary/`),
          Http.get(`/api/projects/${project.id}/tasks/activity-over-time/`, {
            params: { interval },
          }),
        ]);

        if (cancelled) {
          return;
        }

        setDataStatus(Array.isArray(statusRes.data) ? statusRes.data : []);
        setDataPriority(Array.isArray(priorityRes.data) ? priorityRes.data : []);
        setActivityData(Array.isArray(activityRes.data) ? activityRes.data : []);
      } catch (err) {
        if (cancelled) {
          return;
        }
        console.error("Error cargando datos del dashboard:", err);
        setDataStatus([]);
        setDataPriority([]);
        setActivityData([]);
        setError("No pudimos cargar las métricas del proyecto. Intenta nuevamente.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [interval, project.id]);

  const handleIntervalChange = (
    _event: React.MouseEvent<HTMLElement>,
    newInterval: "day" | "week" | "month" | null
  ) => {
    if (newInterval !== null) setInterval(newInterval);
  };

  const totalTasks = dataStatus.reduce((acc, cur) => acc + cur.value, 0);
  const completedTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("completed"))?.value || 0;
  const inProgressTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("progress"))?.value || 0;
  const pendingTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("pending"))?.value || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const completionTone: "success" | "warning" | "error" =
    completionRate >= 70 ? "success" : completionRate >= 40 ? "warning" : "error";

  const kpiCards = useMemo(
    () => [
      {
        icon: <ChecklistIcon />,
        label: "Total tareas",
        value: totalTasks,
        tone: "#0f4c81",
      },
      {
        icon: <TaskAltIcon />,
        label: "Completadas",
        value: completedTasks,
        tone: "#15803d",
      },
      {
        icon: <TimelineIcon />,
        label: "En progreso",
        value: inProgressTasks,
        tone: "#b45309",
      },
      {
        icon: <PriorityHighIcon />,
        label: "Pendientes",
        value: pendingTasks,
        tone: "#b91c1c",
      },
    ],
    [totalTasks, completedTasks, inProgressTasks, pendingTasks]
  );

  return (
    <Dialog fullScreen open={true} onClose={onClose} TransitionComponent={Transition}>
      <AppBar
        sx={{
          position: "relative",
          background: `linear-gradient(95deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          boxShadow: "0 12px 30px rgba(16,24,40,0.22)",
        }}
      >
        <Toolbar sx={{ minHeight: 68 }}>
          <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
          <Box sx={{ ml: 1.2, flex: 1, minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
              Dashboard del Proyecto
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {project.name || "Proyecto sin nombre"}
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 3,
          bgcolor: theme.palette.background.default,
          backgroundImage: `radial-gradient(circle at 10% 10%, ${alpha(
            theme.palette.primary.main,
            0.1
          )} 0%, transparent 35%), radial-gradient(circle at 90% 90%, ${alpha(
            theme.palette.secondary.main,
            0.06
          )} 0%, transparent 38%)`,
        }}
      >
        <Container maxWidth="xl">
          <Card
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.8 },
              mb: 2.2,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              position: "relative",
              overflow: "hidden",
              background: `linear-gradient(120deg, ${alpha(
                theme.palette.primary.main,
                0.16
              )} 0%, ${theme.palette.background.paper} 56%)`,
              "&::after": {
                content: '""',
                position: "absolute",
                right: -80,
                bottom: -80,
                width: 220,
                height: 220,
                borderRadius: "50%",
                background: alpha(theme.palette.primary.main, 0.08),
                pointerEvents: "none",
              },
            }}
          >
            <Stack
              direction={{ xs: "column", lg: "row" }}
              alignItems={{ xs: "flex-start", lg: "center" }}
              justifyContent="space-between"
              spacing={2}
            >
              <Box sx={{ zIndex: 1 }}>
                <Chip
                  size="small"
                  label="Analítica de ejecución"
                  icon={<InsightsRoundedIcon />}
                  sx={{ mb: 1.2, fontWeight: 700, bgcolor: alpha(theme.palette.common.white, 0.84) }}
                />
                <Typography variant="h4" sx={{ fontWeight: 900, lineHeight: 1.08, fontSize: { xs: "1.55rem", md: "2rem" } }}>
                  Dashboard de Proyecto
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.8, maxWidth: 680 }}>
                  Visualiza estado, prioridades y ritmo de trabajo para tomar decisiones con contexto claro.
                </Typography>
              </Box>

              <Stack direction={{ xs: "row", sm: "row" }} spacing={1} sx={{ zIndex: 1, flexWrap: "wrap" }} useFlexGap>
                <Chip
                  label={`Cumplimiento: ${completionRate}%`}
                  color={completionTone}
                  sx={{ fontWeight: 800 }}
                />
                <Chip
                  icon={<CalendarViewWeekRoundedIcon />}
                  label={`Intervalo: ${interval === "day" ? "Día" : interval === "week" ? "Semana" : "Mes"}`}
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
            </Stack>
          </Card>

          {error && (
            <Alert severity="error" sx={{ mb: 2.2, borderRadius: 2.5 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2.2} mb={2.2}>
            {kpiCards.map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item.label}>
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    boxShadow: "0 8px 20px rgba(15,23,42,0.05)",
                    background: `linear-gradient(140deg, ${alpha(item.tone, 0.15)} 0%, ${theme.palette.background.paper} 62%)`,
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Stack direction="row" alignItems="center" spacing={1.1}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: 2,
                          display: "grid",
                          placeItems: "center",
                          bgcolor: alpha(item.tone, 0.18),
                          color: item.tone,
                        }}
                      >
                        {item.icon}
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                    </Stack>
                    {loading ? (
                      <Skeleton sx={{ mt: 1 }} width={80} height={44} />
                    ) : (
                      <Typography variant="h4" sx={{ mt: 1, fontWeight: 900 }}>
                        {item.value}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2.2}>
            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel title="Tareas por estado" subheader="Distribución actual del flujo">
                {loading ? (
                  <Skeleton variant="rounded" height={300} />
                ) : dataStatus.length === 0 ? (
                  <EmptyChartState title="Todavía no hay datos de estado para mostrar." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dataStatus} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={alpha(theme.palette.text.secondary, 0.2)} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend />
                      <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={46}>
                        {dataStatus.map((entry, index) => (
                          <Cell key={`status-cell-${entry.name}-${index}`} fill={getStatusColor(entry.name, index)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel title="Tareas por prioridad" subheader="Balance de carga por urgencia">
                {loading ? (
                  <Skeleton variant="rounded" height={300} />
                ) : dataPriority.length === 0 ? (
                  <EmptyChartState title="Aún no hay prioridades registradas para este periodo." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dataPriority} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={alpha(theme.palette.text.secondary, 0.2)} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend />
                      <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={46}>
                        {dataPriority.map((entry, index) => (
                          <Cell
                            key={`priority-cell-${entry.name}-${index}`}
                            fill={getPriorityColor(entry.name, index)}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel title="Distribución por estado" subheader="Proporción de tareas por etapa">
                {loading ? (
                  <Skeleton variant="rounded" height={300} />
                ) : dataStatus.length === 0 ? (
                  <EmptyChartState title="No hay suficientes datos para construir la distribución." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={dataStatus}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={100}
                        paddingAngle={3}
                        stroke="none"
                        labelLine={false}
                      >
                        {dataStatus.map((entry, index) => (
                          <Cell key={`pie-cell-${entry.name}-${index}`} fill={getStatusColor(entry.name, index)} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel
                title="Actividad en el tiempo"
                subheader="Ritmo de creación según periodo"
                action={
                  <ToggleButtonGroup
                    value={interval}
                    exclusive
                    onChange={handleIntervalChange}
                    size="small"
                    color="primary"
                    aria-label="selector de intervalo"
                    sx={{
                      flexWrap: "wrap",
                      "& .MuiToggleButton-root": {
                        textTransform: "none",
                        px: 1.3,
                        py: 0.5,
                        fontWeight: 700,
                      },
                    }}
                  >
                    <ToggleButton value="day">Día</ToggleButton>
                    <ToggleButton value="week">Semana</ToggleButton>
                    <ToggleButton value="month">Mes</ToggleButton>
                  </ToggleButtonGroup>
                }
              >
                {loading ? (
                  <Skeleton variant="rounded" height={300} />
                ) : activityData.length === 0 ? (
                  <EmptyChartState title="No hay actividad en el intervalo seleccionado." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={activityData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={alpha(theme.palette.text.secondary, 0.2)} />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="tasks"
                        name="Tareas"
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Dialog>
  );
}
