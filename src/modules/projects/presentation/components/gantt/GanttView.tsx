import React, { useEffect, useRef, useState } from "react";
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
  Typography,
  Button,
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
import tasksService from "../../../composition/tasksService";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { notify } from "@/core/ui/components/NotifyToast";
import {
  addCalendarDays,
  calendarDateString,
  calendarDuration,
  constrainTaskDates,
  dependencyError,
  dependencyScheduleError,
  escapeGanttText,
  parseCalendarDate,
  taskDateRange,
} from "../../utils/gantt";
import { formatDateCR } from "@/core/utils/dateTime";

const formatDay = (date: Date) => formatDateCR(calendarDateString(date));
type ZoomView = "day" | "week" | "month" | "quarter" | "year";

interface GanttViewProps {
  columns: ColumnModel[];
  filteredTasks?: TaskModel[];
  setColumns: React.Dispatch<React.SetStateAction<ColumnModel[]>>;
  handleOpenModalDetailTask: (task: TaskModel) => void;
  onRefresh: () => void | Promise<void>;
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
  open: boolean;
  parent?: TaskModel["parent"];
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
  type?: string;
}

const normalizeStatus = (status?: string | null) =>
  status?.toLowerCase().replace("-", "_");

const isCompletedStatus = (status?: string | null) =>
  normalizeStatus(status) === "completed";

const GanttView: React.FC<GanttViewProps> = ({
  columns,
  filteredTasks,
  setColumns,
  handleOpenModalDetailTask,
  onRefresh,
}) => {
  const theme = useTheme();
  const ganttRef = useRef<HTMLDivElement>(null);
  const project = useSelector((state: RootState) => state.project);
  const [currentView, setCurrentView] = useState<ZoomView>("week");

  const pendingSave = useRef(false);
  const mounted = useRef(false);
  const [saving, setSaving] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<GanttTaskId | null>(
    null,
  );
  const [dataRevision, setDataRevision] = useState(0);
  const allTasks = columns.flatMap((column) => column.tasks ?? []);
  const matchingTasks = filteredTasks ?? allTasks;
  const scheduledTasks = matchingTasks.filter(
    (task) => task.id != null && taskDateRange(task),
  );
  const missingDates = matchingTasks.length - scheduledTasks.length;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // ==================== ESTILOS PREMIUM ====================
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .gantt_container {
        --dhx-gantt-base-colors-background: ${theme.palette.background.paper};
        --dhx-gantt-base-colors-background-alt: ${theme.palette.background.default};
        --dhx-gantt-base-colors-text-base: ${theme.palette.text.primary};
        --dhx-gantt-base-colors-text-light: ${theme.palette.text.secondary};
        --dhx-gantt-base-colors-border: ${theme.palette.divider};
        --dhx-gantt-base-colors-border-light: ${theme.palette.divider};
        --dhx-gantt-base-colors-primary: ${theme.palette.button.main};
        --dhx-gantt-base-colors-select: ${alpha(theme.palette.primary.main, 0.16)};
        --dhx-gantt-base-colors-hover-color: ${theme.palette.action.hover};
        --dhx-gantt-font-family: ${theme.typography.fontFamily};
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
        border-radius: 12px !important;
        border: none !important;
        box-shadow: 0 6px 18px ${alpha("#000", theme.palette.mode === "dark" ? 0.28 : 0.13)} !important;
        transition: box-shadow 0.2s ease !important;
      }
      .gantt_task_line:hover {

        box-shadow: 0 12px 30px ${alpha("#000", theme.palette.mode === "dark" ? 0.4 : 0.2)} !important;
      }
      .gantt_task_line.high-priority { background: ${theme.palette.error.main} !important; color: ${theme.palette.getContrastText(theme.palette.error.main)}; }
      .gantt_task_line.medium-priority { background: ${theme.palette.warning.main} !important; color: ${theme.palette.getContrastText(theme.palette.warning.main)}; }
      .gantt_task_line.low-priority { background: ${theme.palette.success.main} !important; color: ${theme.palette.getContrastText(theme.palette.success.main)}; }
      .gantt_task_progress {
        border-radius: 12px !important;
        background: ${alpha("#FFFFFF", 0.35)} !important;
        backdrop-filter: blur(4px);
      }
      .gantt-deadline { background: ${theme.palette.error.main} !important; }
      .gantt_today {
        background: ${theme.palette.primary.main} !important;
        opacity: 0.45;
        width: 4px !important;
      }
      .gantt_task_content {
        color: inherit !important;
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
      const priorityColor =
        task.priority === "high"
          ? theme.palette.error.main
          : task.priority === "medium"
            ? theme.palette.warning.main
            : theme.palette.success.main;
      return `
        <div style="padding:16px 20px; background:${theme.palette.background.paper};
                    color:${theme.palette.text.primary}; border-radius:16px;
                    border:2px solid ${priorityColor}; width:260px; max-width:calc(100vw - 32px); box-sizing:border-box; overflow-wrap:anywhere;
                    box-shadow:0 20px 40px ${alpha("#000", 0.25)}; font-family:${theme.typography.fontFamily};">
          <div style="font-weight:800; font-size:17px; color:${priorityColor};">${escapeGanttText(task.text ?? "")}</div>
          <div style="margin:12px 0; font-size:14px; opacity:0.9;">
            ${formatDay(start)} →
            ${formatDay(addCalendarDays(end, -1))}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:14px; color:${theme.palette.text.secondary};">Progreso:</span>
            <span style="font-weight:700; color:${priorityColor};">${Math.round((task.progress ?? 0) * 100)}%</span>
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

    gantt.templates.task_text = (_start, _end, task) =>
      escapeGanttText(task.text ?? "");
    gantt.templates.timeline_cell_class = (_task, date) =>
      [0, 6].includes(date.getDay()) ? "gantt_weekend" : "";

    return () => style.remove();
  }, [theme]);

  useEffect(() => {
    const findTask = (id: GanttTaskId) =>
      columns
        .flatMap((c) => c.tasks ?? [])
        .find((task) => String(task.id) === String(id));
    const replaceTask = (task: TaskModel) =>
      setColumns((previous) =>
        previous.map((column) => ({
          ...column,
          tasks: column.tasks?.map((item) =>
            item.id === task.id ? task : item,
          ),
        })),
      );
    const resetChart = () => {
      if (mounted.current) setDataRevision((value) => value + 1);
    };
    const persistTask = async (original: TaskModel, updated: TaskModel) => {
      if (pendingSave.current) {
        resetChart();
        return;
      }
      pendingSave.current = true;
      setSaving(true);
      replaceTask(updated);
      try {
        const result = await tasksService.putTask(updated);
        if (mounted.current) {
          replaceTask({ ...updated, ...result });
          try {
            await onRefresh();
          } catch {
            notify.error(
              "El cambio se guardó, pero no se pudo actualizar el resto del proyecto.",
            );
          }
        }
      } catch (error) {
        if (mounted.current) replaceTask(original);
        const detail = axios.isAxiosError(error)
          ? error.response?.data?.detail || error.response?.data?.error
          : null;
        notify.error(
          typeof detail === "string"
            ? detail
            : "No se pudo guardar el cambio. Se restauró la tarea anterior.",
        );
      } finally {
        pendingSave.current = false;
        if (mounted.current) {
          setSaving(false);
          resetChart();
        }
      }
    };

    const dbl = gantt.attachEvent("onTaskDblClick", (id: GanttTaskId) => {
      const task = findTask(id);
      if (task && !pendingSave.current) handleOpenModalDetailTask(task);
      return false;
    });
    const beforeDrag = gantt.attachEvent(
      "onBeforeTaskDrag",
      () => !pendingSave.current,
    );
    const selected = gantt.attachEvent("onTaskSelected", (id) =>
      setSelectedTaskId(id),
    );
    const unselected = gantt.attachEvent("onTaskUnselected", () =>
      setSelectedTaskId(null),
    );
    const lightbox = gantt.attachEvent("onBeforeLightbox", (id) => {
      const task = findTask(id);
      if (task && !pendingSave.current) handleOpenModalDetailTask(task);
      return false;
    });
    // Creation/deletion belongs to the app forms, which persist changes to the API.
    const beforeAdd = gantt.attachEvent("onBeforeTaskAdd", () => false);
    const beforeRemove = gantt.attachEvent("onBeforeTaskDelete", () => false);
    const drag = gantt.attachEvent(
      "onAfterTaskDrag",
      (id: GanttTaskId, mode: string) => {
        const original = findTask(id);
        if (!original || pendingSave.current) {
          resetChart();
          return;
        }
        const changed = gantt.getTask(id) as GanttDragTask;
        const updated = { ...original };
        if (mode === "move" || mode === "resize") {
          const start = parseCalendarDate(changed.start_date);
          const end = parseCalendarDate(changed.end_date);
          const range =
            start && end
              ? constrainTaskDates(
                  start,
                  end,
                  mode,
                  parseCalendarDate(project.start_date),
                  parseCalendarDate(project.end_date),
                )
              : null;
          if (!range) {
            notify.error(
              "La tarea debe durar al menos un día y caber dentro del proyecto.",
            );
            resetChart();
            return;
          }
          const scheduleError = dependencyScheduleError(
            columns.flatMap((column) => column.tasks ?? []),
            Number(original.id),
            range.start,
            range.end,
          );
          if (scheduleError) {
            notify.error(scheduleError);
            resetChart();
            return;
          }
          if (+range.start !== +start! || +range.end !== +end!)
            notify.error("Las fechas se ajustaron a los límites del proyecto.");
          updated.start_date = calendarDateString(range.start);
          updated.end_date = calendarDateString(addCalendarDays(range.end, -1));
          updated.duration = calendarDuration(range.start, range.end);
          if (
            updated.start_date === original.start_date &&
            updated.end_date === original.end_date
          ) {
            resetChart();
            return;
          }
        } else if (mode === "progress") {
          if (
            typeof changed.progress !== "number" ||
            !Number.isFinite(changed.progress) ||
            changed.progress < 0 ||
            changed.progress > 1
          ) {
            notify.error("El progreso debe estar entre 0 % y 100 %.");
            resetChart();
            return;
          }
          const progress = Math.round(changed.progress * 100);
          const blockers = (original.dependencies ?? []).filter(
            (dependency) => !isCompletedStatus(findTask(dependency)?.status),
          );
          const lastColumn = columns[columns.length - 1];
          if (
            progress === 100 &&
            String(original.column) !== String(lastColumn?.id)
          ) {
            notify.error(
              "Mueve la tarea a la última columna antes de completarla.",
            );
            resetChart();
            return;
          }
          if (progress === 100 && blockers.length) {
            notify.error(
              "No puedes completar esta tarea mientras tenga dependencias pendientes.",
            );
            resetChart();
            return;
          }
          if (isCompletedStatus(original.status) && progress < 100) {
            notify.error(
              "Mueve la tarea fuera de la última columna para reabrirla.",
            );
            resetChart();
            return;
          }
          updated.progress = progress;
          updated.status = progress === 100 ? "Completed" : original.status;
          if (
            updated.progress === original.progress &&
            updated.status === original.status
          )
            return;
        } else return;
        void persistTask(original, updated);
      },
    );

    const beforeLink = gantt.attachEvent(
      "onBeforeLinkAdd",
      (_id: GanttTaskId, link: GanttLinkEvent) => {
        if (pendingSave.current) return false;
        const error =
          String(link.type) !== "0"
            ? "Utiliza una dependencia de fin a inicio."
            : dependencyError(
                columns.flatMap((c) => c.tasks ?? []),
                Number(link.source),
                Number(link.target),
              );
        if (error) {
          notify.error(error);
          return false;
        }
        if (
          isCompletedStatus(findTask(link.target)?.status) &&
          !isCompletedStatus(findTask(link.source)?.status)
        ) {
          notify.error(
            "Una tarea completada no puede depender de una tarea pendiente.",
          );
          return false;
        }
        const source = findTask(link.source);
        const target = findTask(link.target);
        const sourceRange = source && taskDateRange(source);
        const targetRange = target && taskDateRange(target);
        if (!source || !target || !sourceRange || !targetRange) {
          notify.error(
            "Ambas tareas deben tener fechas válidas para crear una dependencia.",
          );
          return false;
        }
        const sourceId = Number(link.source);
        const proposedTasks = columns
          .flatMap((column) => column.tasks ?? [])
          .map((task) =>
            task.id === target.id
              ? {
                  ...task,
                  dependencies: [...(task.dependencies ?? []), sourceId],
                }
              : task,
          );
        const scheduleError = dependencyScheduleError(
          proposedTasks,
          Number(target.id),
          targetRange.start,
          targetRange.end,
        );
        if (scheduleError) {
          notify.error(scheduleError);
          return false;
        }
        return true;
      },
    );
    const linkAdd = gantt.attachEvent(
      "onAfterLinkAdd",
      (_id: GanttTaskId, link: GanttLinkEvent) => {
        const original = findTask(link.target);
        if (original)
          void persistTask(original, {
            ...original,
            dependencies: [
              ...(original.dependencies ?? []),
              Number(link.source),
            ],
          });
      },
    );
    const beforeDelete = gantt.attachEvent(
      "onBeforeLinkDelete",
      () => !pendingSave.current,
    );
    const linkDelete = gantt.attachEvent(
      "onAfterLinkDelete",
      (_id: GanttTaskId, link: GanttLinkEvent) => {
        const original = findTask(link.target);
        if (original)
          void persistTask(original, {
            ...original,
            dependencies: (original.dependencies ?? []).filter(
              (id) => id !== Number(link.source),
            ),
          });
      },
    );

    return () => {
      [
        dbl,
        beforeDrag,
        selected,
        unselected,
        lightbox,
        beforeAdd,
        beforeRemove,
        drag,
        beforeLink,
        linkAdd,
        beforeDelete,
        linkDelete,
      ].forEach((id) => gantt.detachEvent(id));
    };
  }, [
    columns,
    setColumns,
    handleOpenModalDetailTask,
    onRefresh,
    project.start_date,
    project.end_date,
  ]);

  // ==================== DEADLINE + TODAY LINE + ZOOM INIT ====================
  useEffect(() => {
    if (!ganttRef.current) return;

    gantt.locale = {
      date: {
        month_full: [
          "Enero",
          "Febrero",
          "Marzo",
          "Abril",
          "Mayo",
          "Junio",
          "Julio",
          "Agosto",
          "Septiembre",
          "Octubre",
          "Noviembre",
          "Diciembre",
        ],
        month_short: [
          "Ene",
          "Feb",
          "Mar",
          "Abr",
          "May",
          "Jun",
          "Jul",
          "Ago",
          "Sep",
          "Oct",
          "Nov",
          "Dic",
        ],
        day_full: [
          "Domingo",
          "Lunes",
          "Martes",
          "Miércoles",
          "Jueves",
          "Viernes",
          "Sábado",
        ],
        day_short: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
      },
      labels: {
        ...gantt.locale.labels,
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
        column_priority: "Prioridad",
      },
    };

    gantt.config.row_height = 60;
    gantt.config.bar_height = 36;
    gantt.config.scale_height = 70;
    gantt.config.drag_progress = true;
    gantt.config.drag_move = true;
    gantt.config.drag_resize = true;
    // Keep day-sized movement at every zoom level, rather than snapping to weeks/months.
    gantt.config.round_dnd_dates = false;
    gantt.config.time_step = 24 * 60;
    gantt.config.duration_unit = "day";
    gantt.config.work_time = false;
    gantt.config.preserve_scroll = true;
    gantt.config.fit_tasks = true;
    gantt.config.start_date = undefined;
    gantt.config.end_date = undefined;
    gantt.config.show_errors = true;
    gantt.config.drag_links = true;
    gantt.config.show_links = true;
    gantt.config.autosize = false;
    gantt.config.keyboard_navigation = true;

    gantt.config.columns = [
      {
        name: "text",
        label: "Tarea",
        width: "*",
        min_width: 150,
        tree: true,
        template: (task) => escapeGanttText(task.text ?? ""),
      },
      {
        name: "start_date",
        label: "Inicio",
        align: "center",
        width: 100,
        template: (task) => formatDay(task.start_date!),
      },
      {
        name: "end_date",
        label: "Fin",
        align: "center",
        width: 100,
        template: (task) => formatDay(addCalendarDays(task.end_date!, -1)),
      },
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
        name: "priority",
        label: "Prioridad",
        align: "center",
        width: 100,
        template: function (obj) {
          const priorities = { high: "Alta", medium: "Media", low: "Baja" };
          return (
            priorities[(obj.priority ?? "low") as GanttPriority] ||
            obj.priority ||
            ""
          );
        },
      },
    ];

    gantt.plugins({ tooltip: true, marker: true, keyboard_navigation: true });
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
            {
              unit: "quarter",
              step: 1,
              format: (date: Date) =>
                `T${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear()}`,
            },
            { unit: "month", step: 1, format: "%F" },
          ],
          min_column_width: 90,
          scale_height: 70,
        },
        {
          name: "year",
          scales: [
            { unit: "year", step: 1, format: "%Y" },
            {
              unit: "quarter",
              step: 1,
              format: (date: Date) => `T${Math.floor(date.getMonth() / 3) + 1}`,
            },
          ],
          min_column_width: 100,
          scale_height: 70,
        },
      ],
    });

    const zoomEvent = gantt.ext.zoom.attachEvent(
      "onAfterZoom",
      (_level, config) => {
        setCurrentView(config.name as ZoomView);
      },
    );
    gantt.ext.zoom.setLevel("week");
    const container = ganttRef.current;
    const resize = () => {
      const width = container.clientWidth;
      const compact = width < 900;
      gantt.config.grid_width =
        width < 600
          ? Math.min(150, Math.round(width * 0.38))
          : compact
            ? 260
            : Math.min(660, Math.round(width * 0.55));
      gantt.config.columns.forEach((column) => {
        column.hide = compact && column.name !== "text";
      });
      gantt.config.row_height = container.clientHeight < 400 ? 40 : 52;
      gantt.config.bar_height = container.clientHeight < 400 ? 24 : 32;
      gantt.setSizes();
      gantt.render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    return () => {
      observer.disconnect();
      gantt.ext.zoom.detachEvent(zoomEvent);
      gantt.ext.tooltips?.tooltip.hide();
      // v9 GPL uses a shared instance: destructor would prevent reopening this tab.
      gantt.clearAll();
    };
  }, []);

  // ==================== DATOS ====================
  useEffect(() => {
    const scroll = gantt.getScrollState();
    const selected = gantt.getSelectedId();
    const collapsed = new Set<string>();
    gantt.eachTask((task) => {
      if (!task.$open) collapsed.add(String(task.id));
    });
    const tasks =
      filteredTasks ?? columns.flatMap((column) => column.tasks ?? []);
    const visible = tasks.filter(
      (task) => task.id != null && taskDateRange(task),
    );
    const ids = new Set(visible.map((task) => task.id));
    const data: GanttParsedTask[] = visible.map((task) => {
      const range = taskDateRange(task)!;
      // Orphaned tasks remain visible; a cyclic parent chain is flattened.
      let parent = task.parent;
      const seen = new Set([task.id]);
      let ancestor = parent;
      while (ancestor != null && ids.has(ancestor)) {
        if (seen.has(ancestor)) {
          parent = null;
          break;
        }
        seen.add(ancestor);
        ancestor = visible.find((item) => item.id === ancestor)?.parent;
      }
      return {
        id: task.id,
        text: task.name || "Tarea sin nombre",
        start_date: range.start,
        duration: calendarDuration(range.start, range.end),
        progress: isCompletedStatus(task.status)
          ? 1
          : Math.max(0, Math.min(100, task.progress ?? 0)) / 100,
        priority: (task.priority?.toLowerCase() || "low") as GanttPriority,
        open: !collapsed.has(String(task.id)),
        parent: parent != null && ids.has(parent) ? parent : 0,
      };
    });
    const links: GanttLink[] = visible.flatMap((task) =>
      [...new Set(task.dependencies ?? [])]
        .filter((id) => ids.has(id) && id !== task.id)
        .map((id) => ({
          id: `${id}-${task.id}`,
          source: id,
          target: task.id!,
          type: "0",
        })),
    );
    gantt.clearAll();
    gantt.parse({ data, links });
    gantt.addMarker({
      start_date: parseCalendarDate(new Date())!,
      css: "gantt_today",
      text: "Hoy",
      title: formatDay(new Date()),
    });
    const deadline = parseCalendarDate(project.end_date);
    if (deadline)
      gantt.addMarker({
        start_date: addCalendarDays(deadline, 1),
        css: "gantt-deadline",
        text: "Entrega",
        title: formatDay(deadline),
      });
    if (selected != null && gantt.isTaskExists(selected))
      gantt.selectTask(selected);
    else setSelectedTaskId(null);
    gantt.scrollTo(scroll.x, scroll.y);
  }, [columns, filteredTasks, project.end_date, dataRevision]);

  // ==================== CAMBIO DE ESCALA ====================
  const setScale = (mode: ZoomView) => {
    setCurrentView(mode);
    gantt.ext.zoom.setLevel(mode);
  };

  const zoomIn = () => gantt.ext.zoom.zoomIn();
  const zoomOut = () => gantt.ext.zoom.zoomOut();
  const goToday = () => {
    const today = parseCalendarDate(new Date())!;
    const range = gantt.getState();
    gantt.config.start_date = new Date(
      Math.min(+range.min_date, +addCalendarDays(today, -7)),
    );
    gantt.config.end_date = new Date(
      Math.max(+range.max_date, +addCalendarDays(today, 7)),
    );
    gantt.render();
    gantt.showDate(today);
  };
  const goToTasks = () => {
    gantt.config.start_date = undefined;
    gantt.config.end_date = undefined;
    gantt.render();
    const first = [...scheduledTasks].sort(
      (a, b) => +taskDateRange(a)!.start - +taskDateRange(b)!.start,
    )[0];
    if (first?.id != null) gantt.showTask(first.id);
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
      {/* Toolbar Premium */}
      <Paper
        sx={{
          borderRadius: 3,
          mb: 1,
          p: 1,
          flexShrink: 0,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ flexWrap: "wrap", gap: 0.5 }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ flexWrap: "wrap", gap: 0.5 }}
          >
            <Chip
              size="small"
              label={saving ? "Guardando…" : `${scheduledTasks.length} tareas`}
              role="status"
            />
            {parseCalendarDate(project.end_date) && (
              <Chip
                label={`Entrega: ${formatDay(parseCalendarDate(project.end_date)!)}`}
                color="error"
                variant="filled"
                size="small"
                sx={{ fontWeight: 700, borderRadius: 2 }}
              />
            )}
          </Stack>
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{
              "& .MuiIconButton-root": { p: { xs: 0.5, sm: 1 } },
              "& .MuiSvgIcon-root": { fontSize: { xs: 20, sm: 24 } },
            }}
          >
            <Tooltip title="Hoy">
              <IconButton aria-label="Ir a hoy" onClick={goToday} size="small">
                <Today />
              </IconButton>
            </Tooltip>
            <Tooltip title="Acercar">
              <IconButton
                aria-label="Acercar"
                disabled={currentView === "day"}
                onClick={zoomIn}
                size="small"
              >
                <ZoomIn />
              </IconButton>
            </Tooltip>
            <Tooltip title="Alejar">
              <IconButton
                aria-label="Alejar"
                disabled={currentView === "year"}
                onClick={zoomOut}
                size="small"
              >
                <ZoomOut />
              </IconButton>
            </Tooltip>
            <Box
              sx={{
                mx: 2,
                height: 30,
                width: "1px",
                bgcolor: "divider",
                opacity: 0.5,
              }}
            />
            <Tooltip title="Vista Día">
              <IconButton
                aria-label="Vista día"
                aria-pressed={currentView === "day"}
                onClick={() => setScale("day")}
                color={currentView === "day" ? "primary" : "default"}
                sx={{
                  bgcolor:
                    currentView === "day"
                      ? alpha(theme.palette.primary.main, 0.15)
                      : "transparent",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <DayIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Vista Semana">
              <IconButton
                aria-label="Vista semana"
                aria-pressed={currentView === "week"}
                onClick={() => setScale("week")}
                color={currentView === "week" ? "primary" : "default"}
                sx={{
                  bgcolor:
                    currentView === "week"
                      ? alpha(theme.palette.primary.main, 0.15)
                      : "transparent",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <WeekIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Vista Mes">
              <IconButton
                aria-label="Vista mes"
                aria-pressed={currentView === "month"}
                onClick={() => setScale("month")}
                color={currentView === "month" ? "primary" : "default"}
                sx={{
                  bgcolor:
                    currentView === "month"
                      ? alpha(theme.palette.primary.main, 0.15)
                      : "transparent",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <MonthIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
        <Stack
          direction="row"
          sx={{ mt: 0.5, gap: 1, alignItems: "center", flexWrap: "wrap" }}
        >
          <Button
            size="small"
            onClick={goToTasks}
            disabled={!scheduledTasks.length}
          >
            Ir a las tareas
          </Button>
          <Button
            size="small"
            disabled={saving || selectedTaskId == null}
            onClick={() => {
              const task = allTasks.find(
                (item) => String(item.id) === String(selectedTaskId),
              );
              if (task) handleOpenModalDetailTask(task);
            }}
          >
            Ver detalle
          </Button>
          <Typography variant="caption" color="text.secondary">
            {
              {
                day: "Día",
                week: "Semana",
                month: "Mes",
                quarter: "Trimestre",
                year: "Año",
              }[currentView]
            }{" "}
            · Doble clic en una tarea para ver detalles
          </Typography>
          {missingDates > 0 && (
            <Typography variant="caption" color="warning.main">
              {missingDates} tareas sin fechas válidas; asígnalas desde Kanban.
            </Typography>
          )}
        </Stack>
      </Paper>

      {/* Gantt */}
      <Paper
        elevation={1}
        sx={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          borderRadius: 3,
          overflow: "hidden",
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          bgcolor: "background.paper",
        }}
      >
        {!scheduledTasks.length && (
          <Box
            sx={{
              position: "absolute",
              inset: "75px 0 0",
              zIndex: 2,
              bgcolor: "background.paper",
              display: "grid",
              placeItems: "center",
              p: 2,
              textAlign: "center",
            }}
          >
            <Typography color="text.secondary">
              {!matchingTasks.length && allTasks.length
                ? "No hay tareas que coincidan con los filtros. Cambia o limpia los filtros."
                : "Agrega fechas de inicio y fin a tus tareas para ver el cronograma."}
            </Typography>
          </Box>
        )}
        <div ref={ganttRef} style={{ width: "100%", height: "100%" }} />
      </Paper>
    </Box>
  );
};

export default GanttView;
