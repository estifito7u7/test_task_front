import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useTheme,
  LinearProgress,
  Skeleton,
} from "@mui/material";
import {
  ArrowDownward,
  ArrowUpward,
  CheckCircle,
  Pending,
  Timeline,
  Work,
} from "@mui/icons-material";
import Lottie from "lottie-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import animationData from "../components/prueba.json";
import projectService from "@/modules/projects/application/services/ProjectService";
import { DashboardStatsProjects } from "@/modules/projects/domain/models/DashboarStatsProjects";

const COLORS = ["#16a34a", "#f59e0b", "#ef4444", "#0ea5e9"];
const SECTIONS = ["home", "dashboard"];

const HomeDashboard = () => {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [stats, setStats] = useState<DashboardStatsProjects | null>(null);
  const isScrolling = useRef(false);

  const scrollToSection = (index: number) => {
    if (!containerRef.current) return;
    containerRef.current.scrollTo({
      top: index * containerRef.current.clientHeight,
      behavior: "smooth",
    });
    setCurrentSection(index);
  };

  const getDashboardProjects = async () => {
    try {
      const res = await projectService.getDashboardProjects();
      setStats(res);
    } catch (error) {
      console.error(error);
    }
  };

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (isScrolling.current) return;

      if (e.deltaY > 0 && currentSection < SECTIONS.length - 1) {
        isScrolling.current = true;
        scrollToSection(currentSection + 1);
      } else if (e.deltaY < 0 && currentSection > 0) {
        isScrolling.current = true;
        scrollToSection(currentSection - 1);
      }

      setTimeout(() => {
        isScrolling.current = false;
      }, 800);
    },
    [currentSection]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
    }
    return () => {
      container?.removeEventListener("wheel", handleWheel);
    };
  }, [handleWheel]);

  useEffect(() => {
    getDashboardProjects();
  }, []);

  const kpiItems = stats
    ? [
        {
          title: "Pendientes",
          value: stats.pending_tasks,
          color: theme.palette.error.main,
          icon: <Pending />,
        },
        {
          title: "Completadas",
          value: stats.completed_tasks,
          color: theme.palette.success.main,
          icon: <CheckCircle />,
        },
        {
          title: "En progreso",
          value: stats.in_progress_tasks,
          color: theme.palette.warning.main,
          icon: <Timeline />,
        },
        {
          title: "Proyectos Activos",
          value: stats.active_projects,
          color: theme.palette.info.main,
          icon: <Work />,
        },
      ]
    : [];

  return (
    <Box
      ref={containerRef}
      sx={{
        height: "84vh",
        width: "100%",
        overflow: "hidden",
        scrollSnapType: "y mandatory",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "fixed",
          right: 16,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          zIndex: 10,
          gap: 1,
        }}
      >
        {SECTIONS.map((_, i) => (
          <Tooltip key={i} title={i === 0 ? "Inicio" : "Dashboard"} placement="left" arrow>
            <Box
              onClick={() => scrollToSection(i)}
              sx={{
                width: currentSection === i ? 26 : 11,
                height: 11,
                borderRadius: 99,
                bgcolor: currentSection === i ? "primary.main" : "grey.400",
                cursor: "pointer",
                transition: "all .2s ease",
              }}
            />
          </Tooltip>
        ))}
      </Box>

      <Box
        sx={{
          height: "84vh",
          width: "100%",
        
          scrollSnapAlign: "start",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            height: "100%",
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            p: { xs: 2, md: 3 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.2fr 1fr" },
            gap: 2.5,
            overflow: "hidden",
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 8% 16%, rgba(11,95,255,0.10), transparent 35%), radial-gradient(circle at 90% 85%, rgba(16,185,129,0.10), transparent 33%)",
              pointerEvents: "none",
            },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", zIndex: 1 }}>
            <Chip
              label="Workspace Kanban"
              color="primary"
              sx={{ width: "fit-content", fontWeight: 700, mb: 1.5 }}
            />
            <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
              Bienvenido a tu panel de trabajo
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 620 }}>
              Organiza proyectos, colabora con tu equipo y supervisa el avance desde
              una vista centralizada enfocada en resultados.
            </Typography>

            <Grid container spacing={1.2} sx={{ mt: 2 }}>
              {[
                { label: "Gestión visual", value: "Kanban + Evidencias", progress: 90 },
                { label: "Seguimiento", value: "Estados y prioridades", progress: 82 },
                { label: "Colaboración", value: "Comentarios en tiempo real", progress: 88 },
              ].map((item) => (
                <Grid item xs={12} sm={4} key={item.label}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.25,
                      borderRadius: 2.5,
                      border: "1px solid",
                      borderColor: "divider",
                      height: "100%",
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {item.label}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {item.value}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={item.progress}
                      sx={{ mt: 1, height: 6, borderRadius: 999 }}
                    />
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Tooltip title="Ir al Dashboard" arrow>
              <IconButton
                onClick={() => scrollToSection(1)}
                sx={{
                  mt: 2.5,
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  boxShadow: "0 6px 16px rgba(11,95,255,0.28)",
                  "&:hover": { bgcolor: theme.palette.primary.dark },
                }}
              >
                <ArrowDownward />
              </IconButton>
            </Tooltip>
          </Box>

          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              p: 2,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              bgcolor: "transparent",
              zIndex: 1,
            }}
          >
            <Lottie
              animationData={animationData}
              loop
              autoplay
              style={{ width: "100%", maxWidth: 380, height: 250 }}
            />
            <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5 }}>
              TEST TASK
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Plataforma para gestionar tareas con claridad y control.
            </Typography>
            <Box
              sx={{
                mt: 1.5,
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 1,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  textAlign: "center",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Productividad
                </Typography>
                <Typography variant="subtitle1" fontWeight={800}>
                  +27%
                </Typography>
              </Paper>
              <Paper
                elevation={0}
                sx={{
                  p: 1,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  textAlign: "center",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Tareas activas
                </Typography>
                <Typography variant="subtitle1" fontWeight={800}>
                  {stats?.in_progress_tasks ?? "-"}
                </Typography>
              </Paper>
            </Box>
          </Paper>
        </Paper>
      </Box>

      <Box
        sx={{
          height: "84vh",
          width: "100%",
          p: { xs: 1, md: 1.25 },
          scrollSnapAlign: "start",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            height: "100%",
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            p: { xs: 1.25, md: 1.75 },
            overflow: "auto",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              flexDirection: { xs: "column", md: "row" },
              mb: 2,
              gap: 1,
            }}
          >
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Resumen ejecutivo de tareas y ritmo semanal
              </Typography>
            </Box>
            {stats && (
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  color="primary"
                  label={`Progreso global: ${stats.global_progress}`}
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  variant="outlined"
                  label="Actualizado en tiempo real"
                  sx={{ fontWeight: 600 }}
                />
                <IconButton
                  size="small"
                  onClick={() => scrollToSection(0)}
                  sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                >
                  <ArrowUpward fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Box>

          {!stats ? (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={130} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={130} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={360} />
              </Grid>
              <Grid item xs={12} md={6}>
                <Skeleton variant="rounded" height={360} />
              </Grid>
            </Grid>
          ) : (
            <>
              <Grid container spacing={2} mb={2}>
                {kpiItems.map((item) => (
                  <Grid item xs={12} sm={6} md={3} key={item.title}>
                    <Card
                      sx={{
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        boxShadow: "none",
                        transition: "all .2s ease",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 8px 18px rgba(15,23,42,0.08)",
                        },
                      }}
                    >
                      <CardContent>
                        <Avatar
                          sx={{
                            bgcolor: `${item.color}20`,
                            color: item.color,
                            width: 44,
                            height: 44,
                            mb: 1.5,
                          }}
                        >
                          {item.icon}
                        </Avatar>
                        <Typography variant="body2" color="text.secondary">
                          {item.title}
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800 }}>
                          {item.value}
                        </Typography>
                        <Chip
                          size="small"
                          label="Últimos 7 días"
                          sx={{ mt: 1, bgcolor: `${item.color}1A`, color: item.color }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} lg={6}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      border: "1px solid",
                      borderColor: "divider",
                      boxShadow: "none",
                      height: "100%",
                      backgroundColor: "background.paper",
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                        Distribución de Tareas
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Balance actual por estado operativo del equipo
                      </Typography>
                      <ResponsiveContainer width="100%" height={340}>
                        <PieChart>
                          <Pie
                            data={stats.pie_data}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={100}
                            dataKey="value"
                            label
                          >
                            {stats.pie_data.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <ChartTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} lg={6}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      border: "1px solid",
                      borderColor: "divider",
                      boxShadow: "none",
                      height: "100%",
                      backgroundColor: "background.paper",
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                        Tareas por Día
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Tendencia semanal de carga y ejecución
                      </Typography>
                      <ResponsiveContainer width="100%" height={340}>
                        <LineChart data={stats.week_tasks}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <ChartTooltip />
                          <Line
                            type="monotone"
                            dataKey="tareas"
                            stroke={theme.palette.primary.main}
                            strokeWidth={3}
                            dot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default HomeDashboard;
