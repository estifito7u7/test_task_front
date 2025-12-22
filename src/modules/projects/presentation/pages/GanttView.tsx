// src/modules/projects/presentation/pages/GanttView.tsx
import React, { useEffect, useRef } from "react";
import { gantt } from "dhtmlx-gantt";
import "dhtmlx-gantt/codebase/dhtmlxgantt.css";
import {
  Box,
  Paper,
  Stack,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
  alpha,
  Chip,
} from "@mui/material";
import {
  CalendarToday as DayIcon,
  ViewWeek as WeekIcon,
  CalendarMonth as MonthIcon,
  ZoomIn,
  ZoomOut,
  Today,
} from "@mui/icons-material";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import tasksService from "../../application/services/TasksService";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";

interface GanttViewProps {
  columns: ColumnModel[];
  setColumns: React.Dispatch<React.SetStateAction<ColumnModel[]>>;
  handleOpenModalDetailTask: (task: TaskModel) => void;
  onRefresh: () => void;
}

const GanttView: React.FC<GanttViewProps> = ({
  columns,
  setColumns,
  handleOpenModalDetailTask,
  onRefresh,
}) => {
  const theme = useTheme();
  const ganttRef = useRef<HTMLDivElement>(null);
  const project = useSelector((state: RootState) => state.project);
  const currentView = useRef<"day" | "week" | "month">("week");

  // ==================== ESTILOS PREMIUM ====================
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .gantt_container {
        background: ${theme.palette.background.paper} !important;
       
        border-radius: 16px;
        overflow: hidden;
      }
      .gantt_grid_scale, .gantt_task_scale {
        background: ${alpha(theme.palette.primary.main, 0.08)} !important;
        backdrop-filter: blur(12px);
        color: ${theme.palette.text.primary} !important;
        font-weight: 600 !important;
        font-size: 13px !important;
        border-bottom: 1px solid ${theme.palette.divider} !important;
      }
      .gantt_task_row, .gantt_row {
        background: transparent !important;
      }
      .gantt_task_line {
        height: 36px !important;
        border-radius: 12px !important;
        border: none !important;
        box-shadow: 0 6px 20px ${alpha("#000", theme.palette.mode === "dark" ? 0.3 : 0.12)} !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      }
      .gantt_task_line:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 32px ${alpha("#000", theme.palette.mode === "dark" ? 0.4 : 0.18)} !important;
      }
      .high-priority .gantt_task_line { background: linear-gradient(135deg, #f44336, #d32f2f) !important; }
      .medium-priority .gantt_task_line { background: linear-gradient(135deg, #ff9800, #f57c00) !important; }
      .low-priority .gantt_task_line { background: linear-gradient(135deg, #4caf50, #388e3c) !important; }
      .gantt_task_progress {
        border-radius: 12px !important;
        background: rgba(255, 255, 255, 0.3) !important;
        backdrop-filter: blur(4px);
      }
      .gantt_today {
        background: ${theme.palette.primary.main} !important;
        opacity: 0.3;
        width: 4px !important;
      }
      .gantt_task_content {
        color: white !important;
        font-weight: 600 !important;
        font-size: 13px !important;
        padding-left: 12px !important;
      }
      .gantt_add, .gantt_grid_head_add, .gantt_quick_info { display: none !important; }
      #project-deadline-line .deadline-label {
        background: ${theme.palette.error.main};
        color: white;
        padding: 10px 18px;
        border-radius: 16px;
        font-size: 13px;
        font-weight: 700;
        box-shadow: 0 10px 30px ${alpha(theme.palette.error.main, 0.4)};
        white-space: nowrap;
        animation: pulse 2s infinite;
      }
      @keyframes pulse {
        0%, 100% { opacity: 0.9; }
        50% { opacity: 1; }
      }
      .high-priority .gantt_cell { color: #f44336 !important; }
      .medium-priority .gantt_cell { color: #ff9800 !important; }
      .low-priority .gantt_cell { color: #4caf50 !important; }
    `;
    document.head.appendChild(style);

    // Tooltip premium
    gantt.templates.tooltip_text = (start: Date, end: Date, task: any) => {
      const priorityColor = task.priority === "high" ? "#f44336" :
        task.priority === "medium" ? "#ff9800" : "#4caf50";
      return `
        <div style="padding:16px 20px; background:${theme.palette.background.paper};
                    color:${theme.palette.text.primary}; border-radius:16px;
                    border:2px solid ${priorityColor}; min-width:260px;
                    box-shadow:0 20px 40px ${alpha("#000", 0.25)}; font-family:${theme.typography.fontFamily};">
          <div style="font-weight:800; font-size:17px; color:${priorityColor};">${task.text}</div>
          <div style="margin:12px 0; font-size:14px; opacity:0.9;">
            ${start.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })} →
            ${end.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:14px; color:${theme.palette.text.secondary};">Progreso:</span>
            <span style="font-weight:700; color:${priorityColor};">${Math.round(task.progress * 100)}%</span>
          </div>
        </div>
      `;
    };
    gantt.templates.task_class = (_, __, task: any) => `${task.priority}-priority`;
    gantt.templates.grid_row_class = (_, __, task: any) => `${task.priority}-priority`;

    // Doble click
    const dbl = gantt.attachEvent("onTaskDblClick", (id: any) => {
      const ganttTask = gantt.getTask(id);
      const found = columns.flatMap(c => c.tasks || []).find(t => t.id === ganttTask.id);
      if (found) handleOpenModalDetailTask(found);
      return false;
    });

    // Drag con límites
    const drag = gantt.attachEvent("onAfterTaskDrag", async (id: string, mode: string) => {
      const ganttTask = gantt.getTask(id);
      let updatedTask: TaskModel | null = null;
      const projectStart = project.start_date ? new Date(project.start_date) : null;
      const projectEnd = project.end_date ? new Date(project.end_date) : null;
      setColumns(prev => prev.map(col => {
        if (!col.tasks) return col;
        const idx = col.tasks.findIndex(t => t.id === ganttTask.id);
        if (idx === -1) return col;
        const updated = { ...col.tasks[idx] };
        if (mode === "move" || mode === "resize") {
          let newStart = new Date(ganttTask.start_date!);
          let newEnd = gantt.calculateEndDate(newStart, ganttTask.duration, "day");
          if (projectStart && newStart < projectStart) {
            newStart = projectStart;
            newEnd = gantt.calculateEndDate(newStart, ganttTask.duration, "day");
          }
          if (projectEnd && newEnd > projectEnd) {
            newEnd = projectEnd;
            newStart = gantt.calculateEndDate(newEnd, -ganttTask.duration! + 1, "day");
          }
          updated.start_date = newStart;
          updated.end_date = newEnd;
        }
        if (mode === "progress") {
          updated.progress = Math.round(ganttTask.progress! * 100);
          updated.status = updated.progress >= 100 ? "completed" : "in_progress";
        }
        updatedTask = updated;
        const newTasks = [...col.tasks];
        newTasks[idx] = updated;
        return { ...col, tasks: newTasks };
      }));
      if (updatedTask) {
        try {
          await tasksService.putTask(updatedTask);
          onRefresh();
        } catch (err) {
          console.error(err);
          onRefresh();
        }
      }
    });

    return () => {
      document.head.removeChild(style);
      gantt.detachEvent(dbl);
      gantt.detachEvent(drag);
    };
  }, [theme, columns, setColumns, handleOpenModalDetailTask, onRefresh, project]);

  // ==================== DEADLINE + TODAY LINE + ZOOM INIT ====================
  useEffect(() => {
    if (!ganttRef.current) return;

    gantt.locale = {
      date: {
        month_full: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
        month_short: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
        day_full: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
        day_short: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
      },
      labels: {
        dhx_cal_today_button: "Hoy",
        day_tab: "Día",
        week_tab: "Semana",
        month_tab: "Mes",
        new_task: "Nueva tarea",
        icon_save: "Guardar",
        icon_cancel: "Cancelar",
        icon_details: "Detalles",
        icon_edit: "Editar",
        icon_delete: "Eliminar",
        confirm_closing: "",
        confirm_deleting: "La tarea se borrará definitivamente, ¿continuar?",
        section_description: "Descripción",
        section_time: "Período",
        section_type: "Tipo",
        column_wbs: "EDT",
        column_text: "Tarea",
        column_start_date: "Inicio",
        column_duration: "Duración",
        column_add: "",
        link: "Enlace",
        confirm_link_deleting: "será borrada",
        link_start: " (inicio)",
        link_end: " (fin)",
        type_task: "Tarea",
        type_project: "Proyecto",
        type_milestone: "Hito",
        minutes: "Minutos",
        hours: "Horas",
        days: "Días",
        weeks: "Semanas",
        months: "Meses",
        years: "Años",
        message_error: "Error",
        message_info: "Información",
        message_warning: "Advertencia",
        message_critical: "Crítico",
        section_caption: "Título",
        section_content: "Contenido",
        section_scope: "Alcance",
        section_details: "Detalles",
        section_type_content: "Contenido",
        column_progress: "Progreso",
        column_priority: "Prioridad"
      }
    };

    gantt.config.row_height = 60;
    gantt.config.bar_height = 36;
    gantt.config.scale_height = 70;
    gantt.config.drag_progress = true;
    gantt.config.drag_move = true;
    gantt.config.drag_resize = true;
    gantt.config.round_dnd_dates = false;
    gantt.config.fit_tasks = true;
    gantt.config.show_errors = true;
    gantt.config.autosize = "y";
    gantt.config.keyboard_navigation = true;

    gantt.config.columns = [
      { name: "text", label: "Tarea", width: "*", tree: true },
      { name: "start_date", label: "Inicio", align: "center", width: 100 },
      { name: "end_date", label: "Fin", align: "center", width: 100 },
      { name: "duration", label: "Duración", align: "center", width: 80 },
      { name: "progress", label: "Progreso", align: "center", width: 80, template: function(obj) { return Math.round(obj.progress! * 100) + "%"; } },
      { name: "priority", label: "Prioridad", align: "center", width: 100, template: function(obj) {
        const priorities = { high: "Alta", medium: "Media", low: "Baja" };
        return priorities[obj.priority] || obj.priority;
      } }
    ];

    gantt.init(ganttRef.current);

    // Inicializar la extensión de zoom con niveles personalizados
    gantt.ext.zoom.init({
      levels: [
        {
          name: "day",
          scales: [
            { unit: "day", step: 1, format: "%d %b" },
            { unit: "hour", step: 4, format: "%H:%i" },
          ],
          min_column_width: 80,
          scale_height: 70,
        },
        {
          name: "week",
          scales: [
            { unit: "week", step: 1, format: "Semana %W" },
            { unit: "day", step: 1, format: "%D" },
          ],
          min_column_width: 50,
          scale_height: 70,
        },
        {
          name: "month",
          scales: [
            { unit: "month", step: 1, format: "%F %Y" },
            { unit: "week", step: 1, format: "Sem %W" },
          ],
          min_column_width: 120,
          scale_height: 70,
        },
        {
          name: "quarter",
          scales: [
            { unit: "quarter", step: 1, format: "T%Q %Y" },
            { unit: "month", step: 1, format: "%F" },
          ],
          min_column_width: 90,
          scale_height: 70,
        },
        {
          name: "year",
          scales: [
            { unit: "year", step: 1, format: "%Y" },
            { unit: "quarter", step: 1, format: "T%Q" },
          ],
          min_column_width: 100,
          scale_height: 70,
        },
      ],
    });

    // Establecer vista inicial
    gantt.ext.zoom.setLevel("week");

    const renderLines = () => {
      // Limpiar anteriores
      ["project-deadline-line", "today-line"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayX = gantt.posFromDate(today);

      // Línea de hoy
      if (todayX > 0 && todayX < (ganttRef.current?.offsetWidth || 0)) {
        const todayLine = document.createElement("div");
        todayLine.id = "today-line";
        todayLine.style.cssText = `
          position: absolute;
          top: 0; left: ${todayX}px;
          width: 3px; height: 100%;
          background: ${theme.palette.primary.main};
          opacity: 0.4;
          z-index: 9;
          pointer-events: none;
        `;
        ganttRef.current.appendChild(todayLine);
      }

      // Línea de deadline
      if (project.end_date) {
        const deadline = new Date(project.end_date);
        const x = gantt.posFromDate(deadline);
        if (x > -200 && x < (ganttRef.current?.offsetWidth || 0) + 200) {
          const container = document.createElement("div");
          container.id = "project-deadline-line";
          container.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:11;";
          container.innerHTML = `
            <div style="position:absolute;top:0;left:${x}px;width:5px;height:100%;background:${theme.palette.error.main};border-radius:3px;"></div>
            <div class="deadline-label" style="position:absolute;top:80px;left:${x + 12}px;">
              ENTREGA FINAL
              <div style="font-size:11px;opacity:0.9;margin-top:4px;font-weight:500;">
                ${deadline.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "long" })}
              </div>
            </div>
          `;
          ganttRef.current.appendChild(container);
        }
      }
    };

    renderLines();

    const ids = [
      (gantt as any).attachEvent("onGanttRender", renderLines),
      (gantt as any).attachEvent("onAfterZoom", renderLines),
      (gantt as any).attachEvent("onDataRender", renderLines),
    ];

    return () => {
      ids.forEach(id => (gantt as any).detachEvent(id));
      gantt.clearAll();
    };
  }, [project.end_date, theme]);

  // ==================== DATOS ====================
  useEffect(() => {
    const projectStart = project.start_date ? new Date(project.start_date) : null;
    const projectEnd = project.end_date ? new Date(project.end_date) : null;
    const data = columns.flatMap(col =>
      (col.tasks || []).map(t => {
        if (!t.start_date || !t.end_date) return null;
        const start = new Date(t.start_date);
        const end = new Date(t.end_date);
        const duration = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
        const task: any = {
          id: t.id,
          text: t.name || "Tarea sin nombre",
          start_date: start,
          duration,
          end_date: end,
          progress: t.status === "completed" ? 1 : (t.progress ?? 0) / 100,
          priority: (t.priority?.toLowerCase() || "low") as "high" | "medium" | "low",
          open: true,
          parent: t.parent,
        };
        if (projectStart) task.start_date_min = projectStart;
        if (projectEnd) task.end_date_max = projectEnd;
        return task;
      }).filter(Boolean)
    );
    gantt.clearAll();
    gantt.parse({ data });
  }, [columns, project, theme]);

  // ==================== CAMBIO DE ESCALA ====================
  const setScale = (mode: "day" | "week" | "month") => {
    currentView.current = mode;
    gantt.ext.zoom.setLevel(mode);
  };

  const zoomIn = () => gantt.ext.zoom.zoomIn();
  const zoomOut = () => gantt.ext.zoom.zoomOut();
  const goToday = () => gantt.showDate(new Date());

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Toolbar Premium */}
      <Paper
       sx={{
          borderRadius: 3,
          mb: 4,
          p: 1,
         
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" alignItems="center" spacing={3}>
        
            {project.end_date && (
              <Chip
                label={`Entrega: ${new Date(project.end_date).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}`}
                color="error"
                variant="filled"
                size="small"
                sx={{ fontWeight: 700, borderRadius: 2 }}
              />
            )}
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Hoy"><IconButton onClick={goToday} size="small"><Today /></IconButton></Tooltip>
            <Tooltip title="Acercar"><IconButton onClick={zoomIn} size="small"><ZoomIn /></IconButton></Tooltip>
            <Tooltip title="Alejar"><IconButton onClick={zoomOut} size="small"><ZoomOut /></IconButton></Tooltip>
            <Box sx={{ mx: 2, height: 30, width: "1px", bgcolor: "divider", opacity: 0.5 }} />
            <Tooltip title="Vista Día">
              <IconButton
                onClick={() => setScale("day")}
                color={currentView.current === "day" ? "primary" : "default"}
                sx={{
                  bgcolor: currentView.current === "day" ? alpha(theme.palette.primary.main, 0.15) : "transparent",
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
                }}
              >
                <DayIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Vista Semana">
              <IconButton
                onClick={() => setScale("week")}
                color={currentView.current === "week" ? "primary" : "default"}
                sx={{
                  bgcolor: currentView.current === "week" ? alpha(theme.palette.primary.main, 0.15) : "transparent",
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
                }}
              >
                <WeekIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Vista Mes">
              <IconButton
                onClick={() => setScale("month")}
                color={currentView.current === "month" ? "primary" : "default"}
                sx={{
                  bgcolor: currentView.current === "month" ? alpha(theme.palette.primary.main, 0.15) : "transparent",
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
                }}
              >
                <MonthIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>
      {/* Gantt */}
      <Paper
        elevation={12}
        sx={{
          flex: 1,
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: `${theme.palette.background.default}`,
          border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        }}
      >
        <div ref={ganttRef} style={{ width: "100%", height: "100%" }} />
      </Paper>
    </Box>
  );
};

export default GanttView;