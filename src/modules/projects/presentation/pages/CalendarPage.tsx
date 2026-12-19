// src/modules/projects/presentation/components/CalendarView.tsx
import React, { useMemo, useState, useEffect } from "react";
import {
  Calendar,
  dateFnsLocalizer,
  Event,
  EventProps,
  View,
} from "react-big-calendar";
import {
  format,
  parse,
  startOfWeek,
  getDay,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
} from "date-fns";
import { es as esCR } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  Box,
  Tooltip,
  Typography,
  Chip,
  Stack,
  useTheme,
  useMediaQuery,
  Button,
  IconButton,
  Paper,
  alpha,
  Popover,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Today,
  CalendarMonth,
  ViewWeek,
  CalendarViewDay,
  FilterList,
} from "@mui/icons-material";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { parseCalendarDate, taskDateRange } from "../utils/gantt";
import {
  nowInCostaRicaCalendar,
  toCostaRicaCalendarDate,
} from "@/core/utils/dateTime";
import {
  emptyKanbanFilters,
  matchesKanbanFilters,
} from "../utils/kanbanFilters";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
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
  const compact = useMediaQuery(theme.breakpoints.down("md"));
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const project = useSelector((state: RootState) => state.project);
  const [currentDate, setCurrentDate] = useState<Date>(
    nowInCostaRicaCalendar(),
  );
  const [view, setView] = useState<View>("month");
  // FILTROS Y ORDENAMIENTO
  const [filters, setFilters] = useState({
    showOverdue: true as boolean,
  });
  // === RANGO DEL PROYECTO ===
  const { minDate, maxDate } = useMemo(() => {
    const now = nowInCostaRicaCalendar();
    const start = parseCalendarDate(project.start_date);
    const end = parseCalendarDate(project.end_date);
    const min = start ?? new Date(now.getFullYear() - 1, 0, 1);
    const max = end ?? new Date(now.getFullYear() + 2, 11, 31);
    return { minDate: min, maxDate: max };
  }, [project.start_date, project.end_date]);

  useEffect(() => {
    const start = parseCalendarDate(project.start_date);
    if (start) {
      setCurrentDate(start);
    }
  }, [project.start_date]);
  // === TAREAS ORDENADAS Y FILTRADAS ===
  const processedTasks = useMemo(() => {
    let filtered = [...tasks];
    // Filtros
    if (!filters.showOverdue) {
      filtered = filtered.filter(
        (t) =>
          !matchesKanbanFilters(t, { ...emptyKanbanFilters(), due: "overdue" }),
      );
    }
    // Ordenamiento inteligente
    return filtered.sort((a, b) => {
      const aStart = parseCalendarDate(a.start_date)?.getTime() ?? Infinity;
      const bStart = parseCalendarDate(b.start_date)?.getTime() ?? Infinity;
      const aPriority =
        a.priority === "High" ? 3 : a.priority === "Medium" ? 2 : 1;
      const bPriority =
        b.priority === "High" ? 3 : b.priority === "Medium" ? 2 : 1;
      if (aStart !== bStart) return aStart - bStart;
      return bPriority - aPriority; // Prioridad alta primero
    });
  }, [tasks, filters]);
  const events: Event[] = useMemo(() => {
    return processedTasks.flatMap((task, index) => {
      const range = taskDateRange(task);
      if (task.id == null || !range) return [];
      const allDay =
        /^\d{4}-\d{2}-\d{2}$/.test(task.start_date ?? "") &&
        /^\d{4}-\d{2}-\d{2}$/.test(task.end_date ?? "");
      const start = allDay
        ? range.start
        : toCostaRicaCalendarDate(task.start_date!);
      const end = allDay ? range.end : toCostaRicaCalendarDate(task.end_date!);
      if (
        !Number.isFinite(start.getTime()) ||
        !Number.isFinite(end.getTime()) ||
        end <= start
      )
        return [];
      return [
        {
          id: task.id,
          title: task.name || "Tarea sin nombre",
          start,
          end,
          allDay,
          resource: { ...task, eventIndex: index },
        },
      ];
    });
  }, [processedTasks]);
  // === NAVEGACIÓN SEGURA ===
  const navigate = (
    action: "PREV" | "NEXT" | "TODAY" | "DATE",
    newDate?: Date,
  ) => {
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
    const day = parseCalendarDate(nextDate)!;
    setCurrentDate(day < minDate ? minDate : day > maxDate ? maxDate : day);
  };
  const priorityColor = (priority?: string) => {
    switch (priority) {
      case "High":
        return theme.palette.error.main;
      case "Medium":
        return theme.palette.warning.main;
      case "Low":
        return theme.palette.success.main;
      default:
        return theme.palette.primary.main;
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
    const isOverdue = matchesKanbanFilters(task, {
      ...emptyKanbanFilters(),
      due: "overdue",
    });
    // Contar cuántas tareas hay en el mismo día/hora
    const sameTimeEvents = events.filter(
      (e) => Math.abs(e.start!.getTime() - event.start!.getTime()) < 60000, // 1 minuto de tolerancia
    );
    const hasManyEvents = sameTimeEvents.length > 1;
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
              color: "text.primary",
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
                <ProtectedAvatar
                  source={task.in_charge.photo}
                  sx={{ width: 28, height: 28, fontSize: 12 }}
                >
                  {!task.in_charge.photo && task.in_charge.first_name?.[0]}
                </ProtectedAvatar>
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
            <Stack
              direction="row"
              spacing={0.8}
              flexWrap="wrap"
              gap={0.5}
              sx={{ mb: 1 }}
            >
              {task.priority && (
                <Chip
                  label={
                    task.priority === "High"
                      ? "Alta"
                      : task.priority === "Medium"
                        ? "Media"
                        : "Baja"
                  }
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
                <Chip
                  label="Vencida"
                  size="small"
                  color="error"
                  sx={{ fontSize: "0.7rem", height: 22 }}
                />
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
                        color: theme.palette.getContrastText(
                          tag.color || theme.palette.grey[300],
                        ),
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
              <Box
                sx={{ mt: 1, p: 1, bgcolor: "action.hover", borderRadius: 1 }}
              >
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
            boxShadow: isOverdue
              ? `0 0 0 2px ${theme.palette.error.main}`
              : theme.shadows[1],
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
            <ProtectedAvatar
              source={task.in_charge.photo}
              sx={{ width: 16, height: 16, fontSize: 9 }}
            >
              {!task.in_charge.photo && task.in_charge.first_name?.[0]}
            </ProtectedAvatar>
          )}
          <Typography noWrap sx={{ fontSize: 11, maxWidth: 140 }}>
            {event.title}
          </Typography>
          {isOverdue && <Box sx={{ fontSize: 9, ml: "auto" }}>!</Box>}
        </Box>
      </Tooltip>
    );
  };
  const renderFilters = () => (
    <>
      {/* FILTROS */}
      <Button
        variant={filters.showOverdue ? "contained" : "outlined"}
        size="small"
        onClick={() =>
          setFilters((prev) => ({ ...prev, showOverdue: !prev.showOverdue }))
        }
      >
        Mostrar vencidas
      </Button>
    </>
  );
  // === BARRA DE NAVEGACIÓN PROFESIONAL ===
  const renderToolbar = () => {
    const label = () => {
      if (view === "month")
        return format(currentDate, "MMMM yyyy", { locale: esCR });
      if (view === "week") {
        const start = format(currentDate, "d", { locale: esCR });
        const end = format(addDays(currentDate, 6), "d MMMM yyyy", {
          locale: esCR,
        });
        return `${start} - ${end}`;
      }
      return format(currentDate, "d MMMM yyyy", { locale: esCR });
    };
    return (
      <Paper
        elevation={2}
        sx={{
          borderRadius: 3,
          mb: 1,
          flexShrink: 0,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
          p: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            "& .MuiButton-root": {
              fontSize: { xs: 10, sm: 12 },
              minWidth: 0,
              px: 1,
            },
            "& .MuiButton-startIcon": {
              display: { xs: "none", sm: "inherit" },
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              minWidth: 0,
              flexWrap: "wrap",
            }}
          >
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
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                fontSize: { xs: 13, sm: 16 },
                textAlign: "center",
                minWidth: 0,
              }}
            >
              {label()}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              gap: 0.5,
              alignItems: "center",
              flexWrap: "wrap",
              "& .MuiFormControl-root": { minWidth: { xs: 85, sm: 110 } },
              "& .MuiSelect-select": { fontSize: 12, py: 1 },
            }}
          >
            {compact ? (
              <>
                <IconButton
                  size="small"
                  aria-label="Filtros del calendario"
                  onClick={(event) => setFilterAnchor(event.currentTarget)}
                >
                  <FilterList />
                </IconButton>
                <Popover
                  open={!!filterAnchor}
                  anchorEl={filterAnchor}
                  onClose={() => setFilterAnchor(null)}
                >
                  <Stack sx={{ p: 2, gap: 2, minWidth: 200 }}>
                    {renderFilters()}
                  </Stack>
                </Popover>
              </>
            ) : (
              renderFilters()
            )}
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
    <Box
      sx={{
        height: "100%",
        minHeight: 0,
        minWidth: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {renderToolbar()}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          position: "relative",
          overflow: "hidden",
          "& .rbc-calendar": {
            color: "text.primary",
            fontFamily: "inherit",
            fontSize: { xs: 10, sm: 12 },
          },
          "& .rbc-month-view, & .rbc-time-view, & .rbc-header, & .rbc-month-row, & .rbc-day-bg, & .rbc-time-header-content, & .rbc-time-content, & .rbc-timeslot-group, & .rbc-time-slot, & .rbc-day-slot .rbc-time-slot":
            { borderColor: "divider", minHeight: 0 },
          "& .rbc-today": {
            backgroundColor: alpha(theme.palette.primary.main, 0.12),
          },
          "& .rbc-off-range-bg": { backgroundColor: "background.default" },
          "& .rbc-off-range": { color: "text.disabled" },
          "& .rbc-header": {
            py: 0.75,
            backgroundColor: "action.hover",
            color: "text.secondary",
          },
          "& .rbc-button-link": {
            color: "inherit",
            padding: "2px 4px",
            fontSize: "inherit",
          },
          "& .rbc-show-more": {
            backgroundColor: "background.paper",
            color:
              theme.palette.mode === "light"
                ? theme.palette.secondary.main
                : theme.palette.primary.main,
            fontSize: "inherit",
          },
          "& .rbc-time-content": {
            overflowY: "auto",
            overscrollBehavior: "contain",
          },
          "& .rbc-current-time-indicator": { backgroundColor: "primary.main" },
          "& .rbc-overlay": {
            backgroundColor: "background.paper",
            color: "text.primary",
            borderColor: "divider",
            maxWidth: "100%",
          },
          "& .rbc-event": { boxShadow: "none", p: "1px 3px", borderRadius: 1 },
          "& .rbc-event-content > .MuiBox-root": {
            p: "1px 3px",
            boxShadow: "none",
          },
          "& .rbc-event-content .MuiTypography-root": {
            color: "inherit",
            fontSize: { xs: 9, sm: 11 },
          },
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
          onNavigate={(date) => navigate("DATE", date)}
          view={view}
          onView={(v) => setView(v)}
          views={["month", "week", "day"]}
          min={new Date(1970, 0, 1, 0, 0)}
          max={new Date(1970, 0, 1, 23, 59)}
          step={60}
          timeslots={1}
          showMultiDayTimes
          popup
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
          style={{
            height: "100%",
            background: `${theme.palette.background.paper}`,
          }}
        />
      </Box>
    </Box>
  );
};
export default CalendarView;
