// src/modules/projects/presentation/pages/GanttView.tsx
import React, { useEffect, useRef } from "react";
import { gantt } from "dhtmlx-gantt";
import "dhtmlx-gantt/codebase/dhtmlxgantt.css";
import axios from "axios";
import {
  Box,
  Paper,
  Stack,
  IconButton,
  Tooltip,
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
import { notify } from "@/core/ui/components/NotifyToast";
import { formatDateCR, formatShortDateCR, toDateOnlyCR } from "@/core/utils/dateTime";

interface GanttViewProps {
  columns: ColumnModel[];
  setColumns: React.Dispatch<React.SetStateAction<ColumnModel[]>>;
  handleOpenModalDetailTask: (task: TaskModel) => void;
  onRefresh: () => void;
}

type GanttPriority = "high" | "medium" | "low";
type GanttTaskId = string | number;

interface GanttTooltipTask {
  text?: string;
  priority?: GanttPriority;
  progress?: number;
}

interface GanttDragTask {
  id: GanttTaskId;
  start_date?: string | Date;
  end_date?: string | Date;
  progress?: number;
}

interface GanttParsedTask {
  id?: GanttTaskId;
  text: string;
  start_date: Date;
  duration: number;
  progress: number;
  priority: GanttPriority;
  open: true;
  parent?: TaskModel["parent"];
  start_date_min?: Date;
  end_date_max?: Date;
}

interface GanttLink {
  id: string;
  source: GanttTaskId;
  target: GanttTaskId;
  type: string;
}

interface GanttLinkEvent {
  source: GanttTaskId;
  target: GanttTaskId;
}

const normalizeStatus = (status?: string | null) =>
  status?.toLowerCase().replace("-", "_");

const isCompletedStatus = (status?: string | null) =>
  normalizeStatus(status) === "completed";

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
        border-radius: 14px;
        overflow: hidden;
      }
      .gantt_grid_scale, .gantt_task_scale {
        background: linear-gradient(
          180deg,
          ${alpha(theme.palette.primary.main, 0.16)} 0%,
          ${alpha(theme.palette.primary.main, 0.08)} 100%
        ) !important;
        color: ${theme.palette.text.primary} !important;
        font-weight: 600 !important;
        font-size: 12px !important;
      }
      .gantt_grid_head_cell,
      .gantt_scale_cell,
      .gantt_scale_line {
        background: transparent !important;
        color: ${theme.palette.text.primary} !important;
      }
      .gantt_grid_head_cell {
        font-weight: 700 !important;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        font-size: 11px !important;
      }
      .gantt_grid_head_cell:not(:last-child) {
        border-right: 1px solid ${alpha(theme.palette.primary.main, 0.15)} !important;
      }
      .gantt_scale_cell {
        font-weight: 600 !important;
        border-right: 1px solid ${alpha(theme.palette.primary.main, 0.12)} !important;
      }
      .gantt_scale_line {
        border-bottom: 1px solid ${alpha(theme.palette.primary.main, 0.12)} !important;
      }
      .gantt_layout_cell,
      .gantt_grid,
      .gantt_task {
        background: ${theme.palette.background.paper} !important;
        border: none !important;
      }
      .gantt_grid {
        border-right: none !important;
      }
      .gantt_layout_x,
      .gantt_layout_y,
      .gantt_ver_scroll,
      .gantt_hor_scroll {
        border: none !important;
      }
      .gantt_grid_data .gantt_row,
      .gantt_task_row {
        border: none !important;
        transition: background-color 0.2s ease !important;
      }
      .gantt_task_row, .gantt_row {
        background: transparent !important;
      }
      .gantt_grid_data .gantt_row:nth-child(even),
      .gantt_data_area .gantt_task_row:nth-child(even) {
        background: ${alpha(theme.palette.primary.main, 0.022)} !important;
      }
      .gantt_task_row:hover,
      .gantt_row:hover {
        background: ${alpha(theme.palette.primary.main, 0.07)} !important;
      }
      .gantt_weekend {
        background: ${alpha(theme.palette.secondary.main, theme.palette.mode === "dark" ? 0.16 : 0.06)} !important;
      }
      .gantt_grid_data .gantt_cell {
        color: ${theme.palette.text.secondary} !important;
        font-weight: 500 !important;
      }
      .gantt_grid_data .gantt_cell:first-child {
        color: ${theme.palette.text.primary} !important;
        font-weight: 600 !important;
      }
      .gantt_task_line {
        height: 34px !important;
        border-radius: 12px !important;
        border: none !important;
        box-shadow: 0 6px 18px ${alpha("#000", theme.palette.mode === "dark" ? 0.28 : 0.13)} !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      }
      .gantt_task_line:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 30px ${alpha("#000", theme.palette.mode === "dark" ? 0.4 : 0.2)} !important;
      }
      .high-priority .gantt_task_line { background: linear-gradient(135deg, ${theme.palette.error.main}, ${alpha(theme.palette.error.main, 0.78)}) !important; }
      .medium-priority .gantt_task_line { background: linear-gradient(135deg, ${theme.palette.warning.main}, ${alpha(theme.palette.warning.main, 0.78)}) !important; }
      .low-priority .gantt_task_line { background: linear-gradient(135deg, ${theme.palette.success.main}, ${alpha(theme.palette.success.main, 0.78)}) !important; }
      .gantt_task_progress {
        border-radius: 12px !important;
        background: ${alpha("#FFFFFF", 0.35)} !important;
        backdrop-filter: blur(4px);
      }
      .gantt_today {
        background: ${theme.palette.primary.main} !important;
        opacity: 0.45;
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
      .high-priority .gantt_cell { color: ${theme.palette.error.main} !important; }
      .medium-priority .gantt_cell { color: ${theme.palette.warning.main} !important; }
      .low-priority .gantt_cell { color: ${theme.palette.success.main} !important; }
      .gantt_link_control div, .gantt_task_link .gantt_line_wrapper div {
        background-color: ${alpha(theme.palette.text.secondary, 0.75)} !important;
      }
      .gantt_ver_scroll::-webkit-scrollbar,
      .gantt_hor_scroll::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      .gantt_ver_scroll::-webkit-scrollbar-thumb,
      .gantt_hor_scroll::-webkit-scrollbar-thumb {
        background: ${alpha(theme.palette.primary.main, 0.32)};
        border-radius: 12px;
      }
    `;
    document.head.appendChild(style);

    // Tooltip premium
    gantt.templates.tooltip_text = (
      start: Date,
      end: Date,
      task: GanttTooltipTask,
    ) => {
      const priorityColor = task.priority === "high"
        ? theme.palette.error.main
        : task.priority === "medium"
          ? theme.palette.warning.main
          : theme.palette.success.main;
      return `
        <div style="padding:16px 20px; background:${theme.palette.background.paper};
                    color:${theme.palette.text.primary}; border-radius:16px;
                    border:2px solid ${priorityColor}; min-width:260px;
                    box-shadow:0 20px 40px ${alpha("#000", 0.25)}; font-family:${theme.typography.fontFamily};">
          <div style="font-weight:800; font-size:17px; color:${priorityColor};">${task.text}</div>
          <div style="margin:12px 0; font-size:14px; opacity:0.9;">
            ${formatShortDateCR(start)} →
            ${formatShortDateCR(end)}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:14px; color:${theme.palette.text.secondary};">Progreso:</span>
            <span style="font-weight:700; color:${priorityColor};">${Math.round(task.progress * 100)}%</span>
          </div>
        </div>
      `;
    };

    gantt.templates.task_class = (
      _start: Date,
      _end: Date,
      task: GanttTooltipTask,
    ) => `${task.priority}-priority`;
    gantt.templates.grid_row_class = (
      _start: Date,
      _end: Date,
      task: GanttTooltipTask,
    ) => `${task.priority}-priority`;

// Doble click
    const dbl = gantt.attachEvent("onTaskDblClick", (id: GanttTaskId) => {
      const ganttTask = gantt.getTask(id) as GanttDragTask;
      const found = columns.flatMap(c => c.tasks || []).find(t => t.id === ganttTask.id);
      if (found) handleOpenModalDetailTask(found);
      return false;
    });

    // ==========================================
    // CONTROL DEFINITIVO: SNAP A LÍMITES + NOTIFICACIÓN SOLO SI SE INTENTÓ VIOLAR
    // ==========================================

    const drag = gantt.attachEvent("onAfterTaskDrag", async (id: string, mode: string) => {
      const ganttTask = gantt.getTask(id) as GanttDragTask;
      let updatedTask: TaskModel | null = null;
      const allTasks = columns.flatMap((col) => col.tasks || []);

      const projectStart = project.start_date ? new Date(project.start_date) : null;
      const projectEnd = project.end_date ? new Date(project.end_date) : null;

      setColumns(prev => prev.map(col => {
        if (!col.tasks) return col;
        const idx = col.tasks.findIndex(t => t.id === ganttTask.id);
        if (idx === -1) return col;

        const updated = { ...col.tasks[idx] };

        if (mode === "move" || mode === "resize") {
          const draggedStart = new Date(ganttTask.start_date as string | Date);
          const draggedEnd = new Date(ganttTask.end_date as string | Date);

          let finalStart = draggedStart;
          let finalEnd = draggedEnd;

          let violatedStart = false;
          let violatedEnd = false;

          // Solo snap y notificación si se intentó retroceder el inicio más allá del límite
          if (projectStart && draggedStart < projectStart) {
            finalStart = projectStart;
            violatedStart = true;
          }

          // Solo snap y notificación si se intentó avanzar el final más allá del límite
          if (projectEnd && draggedEnd > projectEnd) {
            finalEnd = projectEnd;
            violatedEnd = true;
          }

          // Notificación y efecto visual SOLO si se violó un límite real
          if (violatedStart || violatedEnd) {
            const taskElement = document.querySelector(`.gantt_task_row[task_id='${ganttTask.id}'] .gantt_task_content`);
            if (taskElement) {
              const originalBg = (taskElement as HTMLElement).style.background || '';
              (taskElement as HTMLElement).style.background = 'rgba(244, 67, 54, 0.7)';
              setTimeout(() => {
                (taskElement as HTMLElement).style.background = originalBg;
              }, 1800);
            }

            const action = violatedStart ? 'retroceder la fecha de inicio más allá del límite' : 'extender la fecha final más allá del fin del proyecto';
            notify.error(
              `Se ajustó automáticamente al límite del proyecto: no puedes ${action}.\n` +
              `Inicio proyecto: ${project.start_date || 'No definido'}\n` +
              `Fin proyecto: ${project.end_date || 'No definido'}`
            );
          }

          // Guardar fechas en dia local CR para evitar desfase por UTC
          updated.start_date = toDateOnlyCR(finalStart);
          updated.end_date = toDateOnlyCR(finalEnd);

          // Recalcular duración correctamente
          const calcStart = new Date(updated.start_date);
          const calcEnd = new Date(updated.end_date);
          updated.duration = Math.max(1, Math.ceil((calcEnd.getTime() - calcStart.getTime()) / 86400000) + 1);
        }

        if (mode === "progress") {
          const nextProgress = Math.round((ganttTask.progress ?? 0) * 100);
          const blockers = (updated.dependencies || [])
            .map((dependencyId) => allTasks.find((task) => task.id === dependencyId))
            .filter((task): task is TaskModel => !!task && task.status !== "Completed");

          if (nextProgress >= 100 && blockers.length > 0) {
            const blockerNames = blockers
              .map((task) => task.name || `#${task.id}`)
              .join(", ");
            notify.error(`No puedes completar esta tarea. Dependencias pendientes: ${blockerNames}`);
            updated.progress = 99;
            updated.status = "In_Progress";
          } else {
            updated.progress = nextProgress;
            updated.status = updated.progress >= 100 ? "Completed" : "In_Progress";
          }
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
          if (axios.isAxiosError(err)) {
            const backendError = err.response?.data?.error || err.response?.data?.status || err.response?.data?.dependencies;
            if (backendError) {
              notify.error(Array.isArray(backendError) ? backendError.join(", ") : String(backendError));
            }
          }
          onRefresh();
        }
      }
    });

    const linkAdd = gantt.attachEvent("onAfterLinkAdd", async (_id: string | number, link: GanttLinkEvent) => {
      const sourceId = Number(link.source);
      const targetId = Number(link.target);

      if (Number.isNaN(sourceId) || Number.isNaN(targetId) || sourceId === targetId) {
        notify.error("Relación inválida entre tareas.");
        onRefresh();
        return;
      }

      const targetTask = columns.flatMap(c => c.tasks || []).find(t => t.id === targetId);
      if (!targetTask) {
        onRefresh();
        return;
      }

      const currentDependencies = targetTask.dependencies || [];
      if (currentDependencies.includes(sourceId)) return;

      const updatedTask: TaskModel = {
        ...targetTask,
        dependencies: [...currentDependencies, sourceId],
      };

      setColumns(prev => prev.map(col => ({
        ...col,
        tasks: (col.tasks || []).map(task =>
          task.id === targetId ? { ...task, dependencies: updatedTask.dependencies } : task
        ),
      })));

      try {
        await tasksService.putTask(updatedTask);
        onRefresh();
      } catch (err) {
        console.error(err);
        notify.error("No se pudo crear la dependencia.");
        onRefresh();
      }
    });

    const linkDelete = gantt.attachEvent("onAfterLinkDelete", async (_id: string | number, link: GanttLinkEvent) => {
      const sourceId = Number(link.source);
      const targetId = Number(link.target);

      if (Number.isNaN(sourceId) || Number.isNaN(targetId)) {
        onRefresh();
        return;
      }

      const targetTask = columns.flatMap(c => c.tasks || []).find(t => t.id === targetId);
      if (!targetTask) {
        onRefresh();
        return;
      }

      const currentDependencies = targetTask.dependencies || [];
      const nextDependencies = currentDependencies.filter(depId => depId !== sourceId);
      if (nextDependencies.length === currentDependencies.length) return;

      const updatedTask: TaskModel = {
        ...targetTask,
        dependencies: nextDependencies,
      };

      setColumns(prev => prev.map(col => ({
        ...col,
        tasks: (col.tasks || []).map(task =>
          task.id === targetId ? { ...task, dependencies: nextDependencies } : task
        ),
      })));

      try {
        await tasksService.putTask(updatedTask);
        onRefresh();
      } catch (err) {
        console.error(err);
        notify.error("No se pudo eliminar la dependencia.");
        onRefresh();
      }
    });

    return () => {
      document.head.removeChild(style);
      gantt.detachEvent(dbl);
      gantt.detachEvent(drag);
      gantt.detachEvent(linkAdd);
      gantt.detachEvent(linkDelete);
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
    gantt.config.drag_links = true;
    gantt.config.show_links = true;
    gantt.config.autosize = "y";
    gantt.config.keyboard_navigation = true;

    gantt.config.columns = [
      { name: "text", label: "Tarea", width: "*", tree: true },
      { name: "start_date", label: "Inicio", align: "center", width: 100 },
      { name: "end_date", label: "Fin", align: "center", width: 100 },
      { name: "duration", label: "Duración", align: "center", width: 80 },
      {
        name: "progress",
        label: "Progreso",
        align: "center",
        width: 80,
        template: function (obj: { progress?: number }) {
          return `${Math.round((obj.progress ?? 0) * 100)}%`;
        },
      },
      {
        name: "priority", label: "Prioridad", align: "center", width: 100, template: function (obj: { priority?: GanttPriority }) {
          const priorities = { high: "Alta", medium: "Media", low: "Baja" };
          return priorities[obj.priority ?? "low"] || obj.priority;
        }
      }
    ];

    gantt.init(ganttRef.current);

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

    gantt.ext.zoom.setLevel("week");
  }, [project.end_date, theme]);

  // ==================== DATOS ====================
  useEffect(() => {
    const projectStart = project.start_date ? new Date(project.start_date) : null;
    const projectEnd = project.end_date ? new Date(project.end_date) : null;

    const data: GanttParsedTask[] = columns.flatMap((col) =>
      (col.tasks || []).flatMap((task) => {
        if (!task.start_date || !task.end_date) return [];

        const start = new Date(task.start_date);
        const end = new Date(task.end_date);
        const duration = Math.max(
          1,
          Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1,
        );

        const parsedTask: GanttParsedTask = {
          id: task.id,
          text: task.name || "Tarea sin nombre",
          start_date: start,
          duration,
          progress: isCompletedStatus(task.status) ? 1 : (task.progress ?? 0) / 100,
          priority: (task.priority?.toLowerCase() || "low") as GanttPriority,
          open: true,
          parent: task.parent,
        };

        if (projectStart) parsedTask.start_date_min = projectStart;
        if (projectEnd) parsedTask.end_date_max = projectEnd;

        return [parsedTask];
      }),
    );

    const links = columns.flatMap((col) =>
      (col.tasks || []).flatMap((task) =>
        (task.dependencies || []).map((dependencyId) => ({
          id: `${dependencyId}-${task.id}`,
          source: dependencyId,
          target: task.id!,
          type: "0",
        })),
      ),
    ) as GanttLink[];

    gantt.clearAll();
    gantt.parse({ data, links });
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
      <Paper sx={{ borderRadius: 3, mb: 4, p: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" alignItems="center" spacing={3}>
            {project.end_date && (
              <Chip
                label={`Entrega: ${formatDateCR(project.end_date)}`}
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
        elevation={1}
        sx={{
          flex: 1,
          borderRadius: 3,
          overflow: "hidden",
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          background: "background.paper",
        }}
      >
        <div ref={ganttRef} style={{ width: "100%", height: "100%" }} />
      </Paper>
    </Box>
  );
};

export default GanttView;
