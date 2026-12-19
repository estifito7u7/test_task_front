import {
  Alert,
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Container,
  Dialog,
  Grid,
  Skeleton,
  LinearProgress,
  Slide,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import TimelineIcon from "@mui/icons-material/Timeline";
import ChecklistIcon from "@mui/icons-material/Checklist";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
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
import FullscreenModalHeader from "@/core/ui/components/FullscreenModalHeader";

const Transition = forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const FALLBACK_COLORS = [
  "#0ea5e9",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
];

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

function translateSummary(name: string) {
  const labels: Record<string, string> = {
    completed: "Completadas",
    "in progress": "En progreso",
    in_progress: "En progreso",
    pending: "Pendientes",
    high: "Alta",
    medium: "Media",
    low: "Baja",
  };
  return labels[name.toLowerCase()] || name;
}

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
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minHeight: 350,
      }}
    >
      <CardHeader
        title={title}
        subheader={subheader}
        titleTypographyProps={{ fontWeight: 700, fontSize: "1rem" }}
        subheaderTypographyProps={{
          color: "text.secondary",
          fontSize: "0.82rem",
        }}
        sx={{
          flexWrap: "wrap",
          gap: 1,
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
        setDataPriority(
          Array.isArray(priorityRes.data) ? priorityRes.data : [],
        );
        setActivityData(
          Array.isArray(activityRes.data) ? activityRes.data : [],
        );
      } catch (err) {
        if (cancelled) {
          return;
        }
        console.error("Error cargando datos del dashboard:", err);
        setDataStatus([]);
        setDataPriority([]);
        setActivityData([]);
        setError(
          "No pudimos cargar las métricas del proyecto. Intenta nuevamente.",
        );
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
    newInterval: "day" | "week" | "month" | null,
  ) => {
    if (newInterval !== null) setInterval(newInterval);
  };

  const totalTasks = dataStatus.reduce((acc, cur) => acc + cur.value, 0);
  const completedTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("complet"))?.value ||
    0;
  const inProgressTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("progress"))?.value ||
    0;
  const pendingTasks =
    dataStatus.find((d) => d.name.toLowerCase().includes("pending"))?.value ||
    0;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const kpiCards = useMemo(
    () => [
      {
        icon: <ChecklistIcon />,
        label: "Total de tareas",
        value: totalTasks,
        tone: theme.palette.primary.main,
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
    [
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      theme.palette.primary.main,
    ],
  );

  return (
    <Dialog
      fullScreen
      open={true}
      onClose={onClose}
      TransitionComponent={Transition}
    >
      <FullscreenModalHeader
        onClose={onClose}
        closeLabel="Cerrar resumen del proyecto"
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
            Resumen del proyecto
          </Typography>
          <Typography
            variant="body2"
            sx={{
              opacity: 0.85,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {project.name || "Proyecto sin nombre"}
          </Typography>
        </Box>
      </FullscreenModalHeader>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 3,
          bgcolor: theme.palette.background.default,
        }}
      >
        <Container
          maxWidth={false}
          sx={{ width: "100%", maxWidth: 1920, px: { xs: 2, md: 4, xl: 6 } }}
        >
          <Card
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.8 },
              mb: 2.2,
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              boxShadow: "none",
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
                  label="VISTA GENERAL"
                  icon={<InsightsRoundedIcon />}
                  sx={{
                    mb: 1.2,
                    fontWeight: 700,
                    color: "primary.main",
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    letterSpacing: ".06em",
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    letterSpacing: "-.04em",
                    lineHeight: 1.2,
                    fontSize: { xs: "1.55rem", md: "2rem" },
                  }}
                >
                  {project.name || "Resumen del proyecto"}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ mt: 0.8, maxWidth: 680 }}
                >
                  El avance de tu equipo, las prioridades y la actividad del
                  proyecto en un solo lugar.
                </Typography>
              </Box>

              <Box sx={{ width: { xs: "100%", lg: 280 }, flexShrink: 0 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography variant="body2" color="text.secondary">
                    Avance del proyecto
                  </Typography>
                  <Typography fontWeight={700} color="primary.main">
                    {loading ? "..." : `${completionRate}%`}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant={loading ? "indeterminate" : "determinate"}
                  value={completionRate}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 1 }}
                >
                  {loading
                    ? "Cargando tareas..."
                    : `${completedTasks} de ${totalTasks} tareas completadas`}
                </Typography>
              </Box>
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
                    bgcolor: "background.paper",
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
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontWeight: 600 }}
                      >
                        {item.label}
                      </Typography>
                    </Stack>
                    {loading ? (
                      <Skeleton sx={{ mt: 1 }} width={80} height={44} />
                    ) : (
                      <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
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
              <ChartPanel
                title="Tareas por estado"
                subheader="Distribución actual del flujo"
              >
                {loading ? (
                  <Skeleton variant="rounded" height={260} />
                ) : dataStatus.length === 0 ? (
                  <EmptyChartState title="Todavía no hay datos de estado para mostrar." />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={dataStatus}
                      margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke={alpha(theme.palette.text.secondary, 0.2)}
                      />
                      <XAxis
                        tickFormatter={translateSummary}
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        labelFormatter={(label) =>
                          translateSummary(String(label))
                        }
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Bar
                        name="Tareas"
                        dataKey="value"
                        radius={[10, 10, 0, 0]}
                        maxBarSize={46}
                      >
                        {dataStatus.map((entry, index) => (
                          <Cell
                            key={`status-cell-${entry.name}-${index}`}
                            fill={getStatusColor(entry.name, index)}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel
                title="Tareas por prioridad"
                subheader="Cantidad de tareas por nivel de prioridad"
              >
                {loading ? (
                  <Skeleton variant="rounded" height={260} />
                ) : dataPriority.length === 0 ? (
                  <EmptyChartState title="Aún no hay prioridades registradas para este periodo." />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={dataPriority}
                      margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke={alpha(theme.palette.text.secondary, 0.2)}
                      />
                      <XAxis
                        tickFormatter={translateSummary}
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        labelFormatter={(label) =>
                          translateSummary(String(label))
                        }
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Bar
                        name="Tareas"
                        dataKey="value"
                        radius={[10, 10, 0, 0]}
                        maxBarSize={46}
                      >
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
              <ChartPanel
                title="Distribución por estado"
                subheader="Proporción de tareas por etapa"
              >
                {loading ? (
                  <Skeleton variant="rounded" height={260} />
                ) : dataStatus.length === 0 ? (
                  <EmptyChartState title="No hay suficientes datos para construir la distribución." />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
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
                          <Cell
                            key={`pie-cell-${entry.name}-${index}`}
                            fill={getStatusColor(entry.name, index)}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        labelFormatter={(label) =>
                          translateSummary(String(label))
                        }
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend
                        formatter={(value) => translateSummary(String(value))}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </ChartPanel>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex" }}>
              <ChartPanel
                title="Actividad en el tiempo"
                subheader="Tareas creadas por periodo"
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
                  <Skeleton variant="rounded" height={260} />
                ) : activityData.length === 0 ? (
                  <EmptyChartState title="No hay actividad en el intervalo seleccionado." />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart
                      data={activityData}
                      margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke={alpha(theme.palette.text.secondary, 0.2)}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        labelFormatter={(label) =>
                          translateSummary(String(label))
                        }
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${theme.palette.divider}`,
                          boxShadow: "0 16px 24px rgba(15,23,42,0.12)",
                          backgroundColor: theme.palette.background.paper,
                        }}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      <Legend
                        formatter={(value) => translateSummary(String(value))}
                      />
                      <Line
                        type="monotone"
                        dataKey="tasks"
                        name="Tareas"
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        dot={{
                          r: 4,
                          strokeWidth: 2,
                          fill: theme.palette.background.paper,
                        }}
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
