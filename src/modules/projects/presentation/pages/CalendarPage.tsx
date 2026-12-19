// src/modules/projects/presentation/components/CalendarView.tsx
import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  Calendar,
  dateFnsLocalizer,
  Event,
  EventProps,
  Navigate,
  View,
} from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import addMonths from "date-fns/addMonths";
import subMonths from "date-fns/subMonths";
import addWeeks from "date-fns/addWeeks";
import subWeeks from "date-fns/subWeeks";
import addDays from "date-fns/addDays";
import subDays from "date-fns/subDays";
import esCR from "date-fns/locale/es";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  Box,
  Tooltip,
  Avatar,
  Typography,
  Chip,
  Stack,
  useTheme,
  Button,
  IconButton,
  Paper,
  alpha,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Badge,
  Popover,
  CircularProgress,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Today,
  CalendarMonth,
  ViewWeek,
  CalendarViewDay,
  FilterList,
  Clear,
} from "@mui/icons-material";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
const locales = { "es-CR": esCR };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});
interface CalendarViewProps {
  tasks: TaskModel[];
  tags: TagModel[];
  onTaskClick: (task: TaskModel) => void;
}
const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  tags,
  onTaskClick,
}) => {
  const theme = useTheme();
  const project = useSelector((state: RootState) => state.project);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  // FILTROS Y ORDENAMIENTO
  const [filters, setFilters] = useState({
    priority: "all" as "all" | "High" | "Medium" | "Low",
    status: "all" as "all" | "Created" | "In_Progress" | "Completed",
    showOverdue: true as boolean,
  });
  // === RANGO DEL PROYECTO ===
  const { minDate, maxDate } = useMemo(() => {
    const now = new Date();
    const start = project.start_date ? new Date(project.start_date) : null;
    const end = project.end_date ? new Date(project.end_date) : null;
    const min = start && !isNaN(start.getTime()) ? start : new Date(now.getFullYear() - 1, 0, 1);
    const max = end && !isNaN(end.getTime()) ? end : new Date(now.getFullYear() + 2, 11, 31);
    return { minDate: min, maxDate: max };
  }, [project.start_date, project.end_date]);

  useEffect(() => {
    const start = project.start_date ? new Date(project.start_date) : null;
    if (start && !isNaN(start.getTime())) {
      setCurrentDate(start);
    }
  }, [project.start_date]);
  // === TAREAS ORDENADAS Y FILTRADAS ===
  const processedTasks = useMemo(() => {
    let filtered = [...tasks];
    // Filtros
    if (filters.priority !== "all") {
      filtered = filtered.filter(t => t.priority === filters.priority);
    }
    if (filters.status !== "all") {
      filtered = filtered.filter(t => t.status === filters.status);
    }
    if (!filters.showOverdue) {
      filtered = filtered.filter(t =>
        !t.end_date || new Date(t.end_date) >= new Date()
      );
    }
    // Ordenamiento inteligente
    return filtered.sort((a, b) => {
      const aStart = new Date(a.start_date!).getTime();
      const bStart = new Date(b.start_date!).getTime();
      const aPriority = a.priority === "High" ? 3 : a.priority === "Medium" ? 2 : 1;
      const bPriority = b.priority === "High" ? 3 : b.priority === "Medium" ? 2 : 1;
      if (aStart !== bStart) return aStart - bStart;
      return bPriority - aPriority; // Prioridad alta primero
    });
  }, [tasks, filters]);
  const events: Event[] = useMemo(() => {
    return processedTasks
      .filter((t) => t.start_date && t.end_date)
      .map((task, index) => ({
        id: task.id!,
        title: task.name || "Tarea sin nombre",
        start: new Date(task.start_date!),
        end: new Date(task.end_date!),
        allDay: false,
        resource: { ...task, eventIndex: index }, // para identificar en tooltip
      }));
  }, [processedTasks]);
  // === NAVEGACIÓN SEGURA ===
  const navigate = (action: "PREV" | "NEXT" | "TODAY" | "DATE", newDate?: Date) => {
    let nextDate = currentDate;
    if (action === "PREV") {
      nextDate =
        view === "month"
          ? subMonths(currentDate, 1)
          : view === "week"
          ? subWeeks(currentDate, 1)
          : subDays(currentDate, 1);
    }
    if (action === "NEXT") {
      nextDate =
        view === "month"
          ? addMonths(currentDate, 1)
          : view === "week"
          ? addWeeks(currentDate, 1)
          : addDays(currentDate, 1);
    }
    if (action === "TODAY") nextDate = new Date();
    if (action === "DATE" && newDate) nextDate = newDate;
    if (nextDate < minDate || nextDate > maxDate) return;
    setCurrentDate(nextDate);
  };
  const priorityColor = (priority?: string) => {
    switch (priority) {
      case "High": return theme.palette.error.main;
      case "Medium": return theme.palette.warning.main;
      case "Low": return theme.palette.success.main;
      default: return theme.palette.primary.main;
    }
  };
  const eventStyleGetter = (event: Event) => {
    const task = event.resource as TaskModel;
    const bg = priorityColor(task.priority);
    return {
      style: {
        backgroundColor: bg,
        color: theme.palette.getContrastText(bg),
        borderRadius: "8px",
        border: "none",
        padding: "4px 8px",
        fontWeight: 600,
        boxShadow: theme.shadows[2],
      },
    };
  };
  // === TOOLTIP CON "X MÁS" ===
  const CustomEventTooltip: React.FC<EventProps> = ({ event }) => {
    const task = event.resource as TaskModel;
    const isOverdue = task.end_date && new Date(task.end_date) < new Date() && task.status !== "Completed";
    // Contar cuántas tareas hay en el mismo día/hora
    const sameTimeEvents = events.filter(e =>
      Math.abs(e.start!.getTime() - event.start!.getTime()) < 60000 // 1 minuto de tolerancia
    );
    const hasManyEvents = sameTimeEvents.length > 1;
    const eventIndex = (task as any).eventIndex || 0;
    return (
      <Tooltip
        arrow
        enterDelay={150}
        leaveDelay={100}
        placement="top"
        componentsProps={{
          tooltip: {
            sx: {
              bgcolor: "background.paper",
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              p: 1.5,
              maxWidth: 380,
              boxShadow: theme.shadows[8],
            },
          },
          arrow: {
            sx: {
              color: "background.paper",
              "&::before": { border: `1px solid ${theme.palette.divider}` },
            },
          },
        }}
        title={
          <Box>
            {/* TÍTULO */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              {task.in_charge && (
                <Avatar
                  src={task.in_charge.photo ? `http://127.0.0.1:8000${task.in_charge.photo}` : undefined}
                  sx={{ width: 28, height: 28, fontSize: 12 }}
                >
                  {!task.in_charge.photo && task.in_charge.first_name?.[0]}
                </Avatar>
              )}
              <Typography variant="subtitle2" fontWeight={700}>
                {task.name}
              </Typography>
            </Box>
            {/* DESCRIPCIÓN */}
            {task.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5, lineHeight: 1.4, fontSize: "0.85rem" }}
              >
                {task.description.length > 150
                  ? task.description.substring(0, 150) + "..."
                  : task.description}
              </Typography>
            )}
            {/* CHIPS */}
            <Stack direction="row" spacing={0.8} flexWrap="wrap" gap={0.5} sx={{ mb: 1 }}>
              {task.priority && (
                <Chip
                  label={task.priority === "High" ? "Alta" : task.priority === "Medium" ? "Media" : "Baja"}
                  size="small"
                  sx={{
                    bgcolor: priorityColor(task.priority),
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.7rem",
                    height: 22,
                  }}
                />
              )}
              {task.status && (
                <Chip
                  label={
                    task.status === "Created"
                      ? "Creada"
                      : task.status === "In_Progress"
                      ? "En progreso"
                      : task.status === "Completed"
                      ? "Completada"
                      : task.status
                  }
                  size="small"
                  color={task.status === "Completed" ? "success" : "default"}
                  variant="outlined"
                  sx={{ fontSize: "0.7rem", height: 22 }}
                />
              )}
              {isOverdue && (
                <Chip label="Vencida" size="small" color="error" sx={{ fontSize: "0.7rem", height: 22 }} />
              )}
            </Stack>
            {/* TAGS */}
            {task.tags && task.tags.length > 0 && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                {task.tags.map((tagId) => {
                  const tag = tags.find((t) => t.id === tagId);
                  return tag ? (
                    <Chip
                      key={tag.id}
                      label={tag.name}
                      size="small"
                      sx={{
                        bgcolor: tag.color || theme.palette.grey[300],
                        color: theme.palette.getContrastText(tag.color || theme.palette.grey[300]),
                        fontSize: "0.65rem",
                        height: 20,
                      }}
                    />
                  ) : null;
                })}
              </Box>
            )}
            {/* INDICADOR DE MÁS TAREAS */}
            {hasManyEvents && (
              <Box sx={{ mt: 1, p: 1, bgcolor: "action.hover", borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  +{sameTimeEvents.length - 1} más en este momento
                </Typography>
              </Box>
            )}
          </Box>
        }
      >
        <Box
          onClick={() => onTaskClick(task)}
          sx={{
            p: "4px 8px",
            borderRadius: 1.5,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            bgcolor: priorityColor(task.priority),
            color: theme.palette.getContrastText(priorityColor(task.priority)),
            boxShadow: isOverdue ? `0 0 0 2px ${theme.palette.error.main}` : theme.shadows[1],
            transition: "all 0.2s ease",
            "&:hover": {
              transform: "translateY(-1px)",
              boxShadow: theme.shadows[4],
            },
            // Si hay muchas tareas, mostrar badge
            ...(hasManyEvents && {
              position: "relative",
              "&::after": {
                content: `""`,
                position: "absolute",
                top: -2,
                right: -2,
                width: 12,
                height: 12,
                bgcolor: "secondary.main",
                borderRadius: "50%",
                border: `2px solid ${theme.palette.background.paper}`,
                fontSize: 8,
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              },
            }),
          }}
        >
          {task.in_charge && (
            <Avatar
              src={task.in_charge.photo ? `http://127.0.0.1:8000${task.in_charge.photo}` : undefined}
              sx={{ width: 16, height: 16, fontSize: 9 }}
            >
              {!task.in_charge.photo && task.in_charge.first_name?.[0]}
            </Avatar>
          )}
          <Typography noWrap sx={{ fontSize: 11, maxWidth: 140 }}>
            {event.title}
          </Typography>
          {isOverdue && <Box sx={{ fontSize: 9, ml: "auto" }}>!</Box>}
        </Box>
      </Tooltip>
    );
  };
  // === BARRA DE NAVEGACIÓN PROFESIONAL ===
  const CustomToolbar = () => {
    const label = () => {
      if (view === "month") return format(currentDate, "MMMM yyyy", { locale: esCR });
      if (view === "week") {
        const start = format(currentDate, "d", { locale: esCR });
        const end = format(addDays(currentDate, 6), "d MMMM yyyy", { locale: esCR });
        return `${start} - ${end}`;
      }
      return format(currentDate, "d MMMM yyyy", { locale: esCR });
    };
    return (
      <Paper
          elevation={2}
        sx={{
          borderRadius: 3,
          mb: 4,
          p: 1,
         
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton onClick={() => navigate("PREV")} size="small">
              <ChevronLeft />
            </IconButton>
            <IconButton onClick={() => navigate("NEXT")} size="small">
              <ChevronRight />
            </IconButton>
            <Button
              variant="contained"
              startIcon={<Today />}
              onClick={() => navigate("TODAY")}
              size="small"
              sx={{ textTransform: "none" }}
            >
              Hoy
            </Button>
            <Typography variant="h6" fontWeight={700} sx={{ minWidth: 220, textAlign: "center" }}>
              {label()}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            {/* FILTROS */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Prioridad</InputLabel>
              <Select
                value={filters.priority}
                label="Prioridad"
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value as any }))}
              >
                <MenuItem value="all">Todas</MenuItem>
                <MenuItem value="High">Alta</MenuItem>
                <MenuItem value="Medium">Media</MenuItem>
                <MenuItem value="Low">Baja</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filters.status}
                label="Estado"
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
              >
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value="Created">Creada</MenuItem>
                <MenuItem value="In_Progress">En progreso</MenuItem>
                <MenuItem value="Completed">Completada</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant={filters.showOverdue ? "contained" : "outlined"}
              size="small"
              onClick={() => setFilters(prev => ({ ...prev, showOverdue: !prev.showOverdue }))}
            >
              Mostrar vencidas
            </Button>
            <Button
              variant={view === "month" ? "contained" : "outlined"}
              startIcon={<CalendarMonth />}
              onClick={() => setView("month")}
              size="small"
            >
              Mes
            </Button>
            <Button
              variant={view === "week" ? "contained" : "outlined"}
              startIcon={<ViewWeek />}
              onClick={() => setView("week")}
              size="small"
            >
              Semana
            </Button>
            <Button
              variant={view === "day" ? "contained" : "outlined"}
              startIcon={<CalendarViewDay />}
              onClick={() => setView("day")}
              size="small"
            >
              Día
            </Button>
          </Box>
        </Box>
      </Paper>
    );
  };
  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CustomToolbar />
      <Box
        sx={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          ...(theme.palette.mode === "dark" && {
            "& .rbc-date-cell .rbc-button-link": {
              color: theme.palette.text.secondary,
            },
            "& .rbc-off-range .rbc-button-link": {
              color: alpha(theme.palette.text.primary, 0.45),
            },
            "& .rbc-current .rbc-button-link": {
              color: theme.palette.text.primary,
              fontWeight: 700,
            },
          }),
        }}
      >
        <Calendar
          localizer={localizer}
          events={events}
          date={currentDate}
          onNavigate={(date) => setCurrentDate(date)}
          view={view}
          onView={(v) => setView(v)}
          views={["month", "week", "day"]}
          min={minDate}
          max={maxDate}
          step={60}
          
          timeslots={1}
          showMultiDayTimes
          popup={false}
          components={{ event: CustomEventTooltip, toolbar: () => null }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={(e) => onTaskClick(e.resource as TaskModel)}
          messages={{
            today: "Hoy",
            previous: "Anterior",
            next: "Siguiente",
            month: "Mes",
            week: "Semana",
            day: "Día",
          }}
          style={{ height: "100%", background: `${theme.palette.background.paper}` }}
        />
      </Box>
    </Box>
  );
};
export default CalendarView;
