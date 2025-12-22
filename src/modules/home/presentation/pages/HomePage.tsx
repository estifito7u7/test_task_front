import React, { useRef, useState, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  useTheme,
  Chip,
  Avatar,
  Paper,
} from "@mui/material";
import {
  ArrowDownward,
  CheckCircle,
  Pending,
  Work,
  Timeline,
} from "@mui/icons-material";
import Lottie from "lottie-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  CartesianGrid,
} from "recharts";
import animationData from "../components/prueba.json";
import projectService from "@/modules/projects/application/services/ProjectService";
import { DashboardStatsProjects } from "@/modules/projects/domain/models/DashboarStatsProjects";

// Datos ejemplo
const pieData = [
  { name: "Completadas", value: 48 },
  { name: "Pendientes", value: 12 },
  { name: "En Progreso", value: 8 },
];
const COLORS = ["#4caf50", "#f44336", "#ff9800"];

const lineData = [
  { name: "Lun", tareas: 5 },
  { name: "Mar", tareas: 8 },
  { name: "Mié", tareas: 6 },
  { name: "Jue", tareas: 10 },
  { name: "Vie", tareas: 12 },
  { name: "Sáb", tareas: 4 },
  { name: "Dom", tareas: 7 },
];

const HomeDashboard = () => {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [stats, setStats] = useState<DashboardStatsProjects | null>(null);
  const isScrolling = useRef(false);

  const sections = ["home", "dashboard"];

  const scrollToSection = (index: number) => {
    if (!containerRef.current) return;
    containerRef.current.scrollTo({
      top: index * window.innerHeight,
      behavior: "smooth",
    });
    setCurrentSection(index);
  };

  const getDashboardProjects = async () => {
    try {
      const res = await projectService.getDashboardProjects();
      setStats(res);
    
    } catch (e) {
      console.error(e);
    }
  };

  // Manejo del scroll con la rueda del mouse
  const handleWheel = (e: WheelEvent) => {
    if (isScrolling.current) return;

    if (e.deltaY > 0 && currentSection < sections.length - 1) {
      // Scroll hacia abajo
      isScrolling.current = true;
      scrollToSection(currentSection + 1);
    } else if (e.deltaY < 0 && currentSection > 0) {
      // Scroll hacia arriba
      isScrolling.current = true;
      scrollToSection(currentSection - 1);
    }

    // Liberar bloqueo después de la animación
    setTimeout(() => {
      isScrolling.current = false;
    }, 800);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
    }
    return () => {
      container?.removeEventListener("wheel", handleWheel);
    };
  }, [currentSection]);

  useEffect(() => {
    getDashboardProjects();
  }, []);

  return (
    <Box
      ref={containerRef}
      sx={{
        height: "84vh",
        width: "100%",
        overflow: "hidden", // controlamos el scroll manual
        scrollSnapType: "y mandatory",
        position: "relative",
      }}
    >
      {/* Navegación por puntos */}
      <Box
        sx={{
          position: "fixed",
          right: 16,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          zIndex: 10,
        }}
      >
        {sections.map((_, i) => (
          <Box
            key={i}
            onClick={() => scrollToSection(i)}
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: currentSection === i ? "primary.main" : "grey.400",
              mb: 2,
              cursor: "pointer",
              transition: "0.3s",
            }}
          />
        ))}
      </Box>

      {/* --- Sección 1: Home con mini Kanban + Partículas --- */}
      <Box
        sx={{
          height: "84vh",
          width: "100%",
          p: 4,
          scrollSnapAlign: "start",
          bgcolor: "background.paper",
          borderRadius: "15px",
        }}
      >
        <Box
          sx={{
            height: "84vh",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            px: 3,
            background: `linear-gradient(135deg, ${theme.palette.primary.light}20, ${theme.palette.background.default})`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Contenido */}
          <Lottie
            animationData={animationData}
            loop
            autoplay
            style={{
              width: 180,
              height: 180,
              textAlign: "center",
              display: "flex",
              justifyContent: "center",
            }}
          />
          <Typography
            fontSize={42}
            fontWeight={700}
            color="primary.main"
            mt={2}
          >
            TEST TASK
          </Typography>
          <Typography
            fontSize={18}
            mt={1}
            color="text.secondary"
            maxWidth={600}
          >
            Organiza tus proyectos, gestiona tus tareas y trabaja en equipo con
            un flujo visual tipo Kanban.
          </Typography>

          {/* Mini Kanban */}
          <Grid
            container
            spacing={2}
            justifyContent="center"
            mt={4}
            sx={{ maxWidth: 900 }}
          >
            {["Pendientes", "En Progreso", "Completadas"].map((col, i) => (
              <Grid item xs={12} sm={4} key={i}>
                <Paper
                  elevation={4}
                  sx={{
                    borderRadius: 3,
                    p: 2,
                    bgcolor: "background.paper",
                    height: 220,
                    transition: "0.3s",
                    "&:hover": { transform: "scale(1.03)" },
                  }}
                >
                  <Chip
                    label={col}
                    sx={{
                      mb: 2,
                      fontWeight: 600,
                      bgcolor:
                        i === 0
                          ? theme.palette.error.main
                          : i === 1
                            ? theme.palette.warning.main
                            : theme.palette.success.main,
                      color: "#fff",
                    }}
                  />
                  {[1, 2, 3].map((task) => (
                    <Card
                      key={task}
                      sx={{
                        mb: 1,
                        p: 1,
                        borderRadius: 2,
                        boxShadow: 2,
                        bgcolor:
                          i === 0
                            ? theme.palette.error.light
                            : i === 1
                              ? theme.palette.warning.light
                              : theme.palette.success.light,
                      }}
                    >
                      <Typography variant="body2">
                        Tarea {task + i * 3}
                      </Typography>
                    </Card>
                  ))}
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Botón Scroll */}
          <Tooltip title="Ir al Dashboard" arrow>
            <IconButton
              onClick={() => scrollToSection(1)}
              sx={{
                mt: 5,
                width: 65,
                height: 65,
                borderRadius: "50%",
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                boxShadow: 4,
                animation: "pulse 2s infinite",
              }}
            >
              <ArrowDownward />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* --- Sección 2: Dashboard --- */}
      <Box
        sx={{
          height: "84vh",
          width: "100%",
          p: 4,
          scrollSnapAlign: "start",
          bgcolor: "background.paper",
          borderRadius: "15px",
        }}
      >
        <Typography variant="h4" fontWeight={700} mb={1}>
          Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" mb={4}>
          Resumen de tareas y progreso semanal
        </Typography>

   
        {stats  && (
          <>
            {/* KPIs */}
            <Grid container spacing={3} mb={4}>
              {[
                {
                  title: "Pendientes",
                  value: stats.pending_tasks,
                  color: "error",
                  icon: <Pending />,
                },
                {
                  title: "Completadas",
                  value: stats.completed_tasks,
                  color: "success",
                  icon: <CheckCircle />,
                },
                {
                  title: "Proyectos Activos",
                  value: stats.active_projects,
                  color: "info",
                  icon: <Work />,
                },
                {
                  title: "Progreso Global",
                  value: stats.global_progress,
                  color: "primary",
                  icon: <Timeline />,
                },
              ].map((item, i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      p: 2,
                      boxShadow: 3,
                      textAlign: "center",
                      bgcolor: "background.paper",
                      transition: "0.3s",
                      "&:hover": {
                        transform: "translateY(-6px)",
                        boxShadow: 6,
                      },
                    }}
                  >
                    <CardContent>
                      <Avatar
                        sx={{
                          bgcolor: `${item.color}.light`,
                          color: `${item.color}.dark`,
                          width: 50,
                          height: 50,
                          mx: "auto",
                          mb: 2,
                        }}
                      >
                        {item.icon}
                      </Avatar>
                      <Typography variant="h6">{item.title}</Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {item.value}
                      </Typography>
                      <Chip
                        size="small"
                        label="Última semana"
                        sx={{
                          mt: 1,
                          bgcolor: `${item.color}.light`,
                          color: `${item.color}.dark`,
                        }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Gráficos */}
            <Grid container spacing={3}>
              {/* Pie Chart */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3, boxShadow: 3, p: 3 }}>
                  <Typography variant="h6" mb={2} fontWeight={600}>
                    Distribución de Tareas
                  </Typography>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={stats.pie_data}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label
                      >
                        {stats.pie_data.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </Grid>

              {/* Line Chart */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 3, boxShadow: 3, p: 3 }}>
                  <Typography variant="h6" mb={2} fontWeight={600}>
                    Tareas por Día
                  </Typography>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={stats.week_tasks}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip />
                      <Line
                        type="monotone"
                        dataKey="tareas"
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        dot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </Grid>
            </Grid>
          </>
        )}
      </Box>
      {/* Animaciones CSS */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </Box>
  );
};

export default HomeDashboard;
