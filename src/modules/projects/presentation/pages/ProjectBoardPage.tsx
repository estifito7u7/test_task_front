import React, { useEffect, useMemo, useState } from "react";
import { DropResult } from "@hello-pangea/dnd";
import { ColumnModel } from "../../domain/models/ColumnModel";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import FilterListIcon from "@mui/icons-material/FilterList";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import {
  createProject,
  updateColumns,
  updateProject,
} from "../slices/projectSlice";
import axios from "axios";
import ColumnForm from "../components/forms/ColumnForm";
import CustomModal from "@/core/ui/components/Modal";
import projectService from "../../composition/projectService";
import columnService from "../../composition/columnService";
import { notify } from "@/core/ui/components/NotifyToast";
import TaskForm from "../components/forms/TaskForm";
import { TaskModel } from "../../domain/models/TaskModel";
import ModalDetailTask from "../components/modals/ModalDetailTask";
import tasksService from "../../composition/tasksService";
import TaskMoveProject from "../components/forms/TaskMoveProject";
import Board from "../components/board/Board";
import KanbanFilterPopover from "../components/board/KanbanFilterPopover";
import {
  activeFilterKeys,
  assignmentLabels,
  dueLabels,
  emptyKanbanFilters,
  fullDropIndex,
  matchesKanbanFilters,
  priorityOptions,
  statusOptions,
} from "../utils/kanbanFilters";
import { useNavigate, useParams } from "react-router-dom";
import AppLoading from "@/core/ui/components/AppLoading";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Paper from "@mui/material/Paper";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { Badge, Chip, GlobalStyles, Tooltip } from "@mui/material";
import GanttView from "../components/gantt/GanttView";
import CalendarPage from "./CalendarPage";
import Http from "@/core/api/Http";
import { useWebSocket } from "@/core/websocket";

function a11yProps(index: number) {
  return {
    id: `project-tab-${index}`,
    "aria-controls": `project-tabpanel-${index}`,
  };
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`project-tabpanel-${index}`}
      aria-labelledby={`project-tab-${index}`}
      {...other}
      style={{
        flex: value === index ? "1 1 0" : undefined,
        minHeight: 0,
        minWidth: 0,
        overflow: "hidden",
        display: value === index ? "flex" : "none",
      }}
    >
      {value === index && (
        <Box
          sx={{ flex: 1, minHeight: 0, minWidth: 0, overflow: "hidden", p: 0 }}
        >
          {children}
        </Box>
      )}
    </div>
  );
}

const ProjectBoard: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.access);
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const project = useSelector((state: RootState) => state.project);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [loadingProject, setLoadingProject] = useState(true);
  const [projectError, setProjectError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [columns, setColumns] = useState<ColumnModel[]>(project.columns || []);
  const tags = project.tags ?? [];
  const [task, setTask] = useState<TaskModel>({});

  const [filters, setFilters] = useState(emptyKanbanFilters);
  const [filterNow, setFilterNow] = useState(Date.now);
  const activeFilters = activeFilterKeys(filters);
  const visibleTasks = useMemo(
    () =>
      Object.fromEntries(
        columns.map((column) => [
          String(column.id),
          (column.tasks ?? []).filter((item) =>
            matchesKanbanFilters(item, filters, userId, new Date(filterNow)),
          ),
        ]),
      ),
    [columns, filters, userId, filterNow],
  );
  const filteredTasks = useMemo(
    () => Object.values(visibleTasks).flat(),
    [visibleTasks],
  );
  const totalTasks = columns.reduce(
    (sum, column) => sum + (column.tasks?.length ?? 0),
    0,
  );
  const visibleCount = Object.values(visibleTasks).reduce(
    (sum, items) => sum + items.length,
    0,
  );
  // UI States
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [addColumnAnchor, setAddColumnAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [modalStates, setModalStates] = useState({
    modal_create_task: false,
    modal_detail_task: false,
    modal_move_task_project: false,
  });

  useEffect(() => {
    setFilters(emptyKanbanFilters());
    setFilterAnchor(null);
  }, [project.id]);

  useEffect(() => {
    const timer = window.setInterval(() => setFilterNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Estado para pestañas
  const [tabValue, setTabValue] = useState(0);
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setFilterAnchor(null);
  };

  const refreshData = async () => {
    const prj = await projectService.getProject(Number(projectId));

    dispatch(updateProject(prj!));
    dispatch(updateColumns(prj!.columns));
  };

  useEffect(() => {
    let active = true;
    setLoadingProject(true);
    setProjectError(false);
    projectService
      .getProject(Number(projectId))
      .then((prj) => {
        if (active) dispatch(createProject(prj));
      })
      .catch((error) => {
        if (active && !axios.isCancel(error)) setProjectError(true);
      })
      .finally(() => {
        if (active) setLoadingProject(false);
      });
    return () => {
      active = false;
    };
  }, [projectId, dispatch, loadAttempt]);

  const handleDragEnd = async ({
    source,
    destination,
    draggableId,
  }: DropResult): Promise<void> => {
    // 1. Validaciones básicas
    if (!destination) return;

    const isSamePosition =
      source.droppableId === destination.droppableId &&
      source.index === destination.index;

    if (isSamePosition) return;

    // 2. Guardar estado previo (rollback)
    const previousColumns = structuredClone(columns);

    // 3. Encontrar columnas
    const sourceColumnIndex = columns.findIndex(
      (col) => col.id?.toString() === source.droppableId,
    );

    const destinationColumnIndex = columns.findIndex(
      (col) => col.id?.toString() === destination.droppableId,
    );

    if (sourceColumnIndex === -1 || destinationColumnIndex === -1) return;
    if (destinationColumnIndex > sourceColumnIndex + 1) {
      notify.error("Avanza la tarea una columna a la vez.");
      return;
    }

    const sourceColumn = columns[sourceColumnIndex];
    const destinationColumn = columns[destinationColumnIndex];
    const allTasks = columns.flatMap((col) => col.tasks || []);
    const completedColumn = columns[columns.length - 1];

    if (!sourceColumn.tasks) return;

    // 4. Crear copias seguras
    const newSourceTasks = [...sourceColumn.tasks];
    const newDestinationTasks =
      sourceColumnIndex === destinationColumnIndex
        ? newSourceTasks
        : [...(destinationColumn.tasks ?? [])];

    // 5. Mover tarea
    const actualSourceIndex = newSourceTasks.findIndex(
      (item) => String(item.id) === draggableId,
    );
    if (actualSourceIndex < 0) return;
    const [movedTask] = newSourceTasks.splice(actualSourceIndex, 1);

    if (!movedTask) return;

    const movingToCompleted =
      destination.droppableId === completedColumn?.id?.toString();
    if (movingToCompleted) {
      const blockers = (movedTask.dependencies || [])
        .map((dependencyId) =>
          allTasks.find((task) => String(task.id) === String(dependencyId)),
        )
        .filter(
          (task): task is TaskModel => !!task && task.status !== "Completed",
        );

      if (blockers.length > 0) {
        const blockerNames = blockers
          .map((task) => task.name || `#${task.id}`)
          .join(", ");
        notify.error(
          `No puedes completar esta tarea. Dependencias pendientes: ${blockerNames}`,
        );
        return;
      }
    }

    const actualDestinationIndex = fullDropIndex(
      destinationColumn.tasks ?? [],
      visibleTasks[destination.droppableId] ?? [],
      draggableId,
      destination.index,
    );
    newDestinationTasks.splice(actualDestinationIndex, 0, movedTask);

    // 6. Crear nuevo estado inmutable
    const newColumns = columns.map((col, index) => {
      if (index === sourceColumnIndex) return { ...col, tasks: newSourceTasks };

      if (index === destinationColumnIndex)
        return { ...col, tasks: newDestinationTasks };

      return col;
    });

    // 7. Optimistic update
    setColumns(newColumns);
    dispatch(updateColumns(newColumns));

    try {
      // 8. Persistir en backend
      await Http.patch(`/api/tasks/${movedTask.id}/move/`, {
        column: Number(destination.droppableId),
        position: actualDestinationIndex + 1,
      });
    } catch (error) {
      console.error("Move task error:", error);

      // 10. Rollback seguro
      setColumns(previousColumns);
      dispatch(updateColumns(previousColumns));

      if (
        axios.isAxiosError(error) &&
        typeof error.response?.data?.error === "string"
      ) {
        notify.error(error.response.data.error);
        return;
      }
      notify.error("No se pudo mover la tarea");
      return;
    }
    try {
      await refreshData();
    } catch {
      notify.error("La tarea se movió, pero no se pudo actualizar el tablero.");
    }
  };

  // UI Handlers
  const openAddColumn = (e: React.MouseEvent<HTMLElement>) =>
    setAddColumnAnchor(e.currentTarget);
  const closeAddColumn = () => setAddColumnAnchor(null);

  const closeModals = () =>
    setModalStates({
      modal_create_task: false,
      modal_detail_task: false,
      modal_move_task_project: false,
    });

  const openCreateTask = () => {
    setTask({});
    setModalStates((prev) => ({ ...prev, modal_create_task: true }));
  };

  const editTask = (t: TaskModel) => {
    setTask(t);
    setModalStates((prev) => ({ ...prev, modal_create_task: true }));
  };

  const openDetailTask = (t: TaskModel) => {
    setTask(t);
    setModalStates((prev) => ({ ...prev, modal_detail_task: true }));
  };

  const openMoveTask = () => {
    setModalStates((prev) => ({ ...prev, modal_move_task_project: true }));
  };

  const deleteColumn = async (col: ColumnModel) => {
    try {
      await columnService.deleteColumn(Number(col.id));
      await refreshData();
    } catch {
      notify.error("Error eliminando columna");
    }
  };

  const deleteTask = async (t: TaskModel) => {
    try {
      await tasksService.deleteTask(t.id!);
      await refreshData();
      closeModals();
    } catch {
      notify.error("Error eliminando tarea");
    }
  };

  const duplicateTask = async (t: TaskModel) => {
    try {
      await tasksService.postTaskDuplicate(t.id!);
      await refreshData();
      closeModals();
    } catch {
      notify.error("Error duplicando tarea");
    }
  };

  // Sync columns if project updates
  useEffect(() => {
    if (project.columns) setColumns(project.columns);
  }, [project.columns]);

  useWebSocket("/ws/notifications/", token, (data) => {
    console.log("📡 Mensaje recibido:", data);

    switch (data.type) {
      case "connected":
        console.log("🔗 Conectado al canal de notificaciones");
        break;

      case "resync":
      case "reconnected":
      case "project_reload":
        console.log("🔄 Recargando lista de proyectos");
        refreshData();
        break;

      default:
        console.warn("⚠️ Tipo no manejado:", data.type);
    }
  });

  useWebSocket(
    project?.id ? `/ws/projects/${project.id}/` : null,
    token,
    (data) => {
      console.log("📡 Mensaje recibido:", data);

      switch (data.type) {
        case "connected":
          console.log("🔗 Conectado al canal del proyecto", data.project);
          break;

        case "task_updated":
        case "task_moved":
        case "task_deleted":
        case "task_duplicated":
        case "resync":
        case "reconnected":
        case "project_reload":
          console.log("🔄 Recargando datos del proyecto por:", data.type);
          refreshData();
          break;

        default:
          console.warn("⚠️ Tipo no manejado:", data.type);
      }
    },
  );

  useEffect(() => {
    if (
      !loadingProject &&
      String(project.id) === projectId &&
      project.active === false
    )
      navigate("/projects");
  }, [project.active, project.id, projectId, loadingProject, navigate]);

  if (loadingProject) return <AppLoading />;
  if (projectError)
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No se pudo cargar el proyecto.</Typography>
        <Button onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
          Reintentar
        </Button>
      </Box>
    );

  return (
    <Box
      className="project-workspace"
      sx={{
        flex: 1,
        height: "100%",
        minHeight: 0,
        minWidth: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: 1,
        overscrollBehavior: "contain",
        "@media (max-height: 600px)": {
          "& .MuiButton-root": { py: "4px" },
        },
      }}
    >
      <GlobalStyles
        styles={{
          "body:has(.project-workspace)": {
            height: "100dvh",
            minHeight: 0,
            overflow: "hidden",
          },
        }}
      />

      {/* Modales */}
      <CustomModal
        open={modalStates.modal_create_task}
        onClose={closeModals}
        widthModal="600px"
      >
        <TaskForm
          handleCloseModal={closeModals}
          handleRefreshData={refreshData}
          objUpdate={task}
        />
      </CustomModal>

      <CustomModal
        open={modalStates.modal_detail_task}
        onClose={closeModals}
        widthModal="700px"
      >
        <ModalDetailTask
          task={task}
          tags={tags}
          handleDeleteTask={deleteTask}
          handleMoveTaskProject={openMoveTask}
          handleDuplicateTask={duplicateTask}
          handleEditTask={editTask}
          onClose={closeModals}
          onRefresh={refreshData}
        />
      </CustomModal>

      <CustomModal
        open={modalStates.modal_move_task_project}
        onClose={closeModals}
        widthModal="500px"
      >
        <TaskMoveProject
          task={task}
          handleRefreshData={refreshData}
          onClose={closeModals}
        />
      </CustomModal>

      {/* Tabs Header */}
      <Paper
        elevation={2}
        sx={{
          borderRadius: 3,
          flexShrink: 0,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 1,
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        {/* contenido */}

        <Box
          display={"flex"}
          sx={{
            minWidth: 0,
            alignItems: "center",
            flex: { xs: "1 1 100%", sm: "0 1 auto" },
            "& .MuiTab-root": {
              minWidth: { xs: 72, sm: 90 },
              px: 1,
              minHeight: 40,
              "@media (max-height: 600px)": { minHeight: 32, py: "4px" },
            },
            "& .MuiTabs-root": {
              minHeight: 40,
              "@media (max-height: 600px)": { minHeight: 32 },
            },
          }}
        >
          <Tooltip title="Filtrar tareas">
            <span>
              <IconButton
                aria-label="Filtrar tareas del proyecto"
                aria-haspopup="dialog"
                aria-expanded={Boolean(filterAnchor)}
                aria-controls={
                  filterAnchor ? "kanban-filter-popover" : undefined
                }
                onClick={(e) => {
                  setFilterNow(Date.now());
                  setFilterAnchor(e.currentTarget);
                }}
                color={activeFilters.length ? "primary" : "default"}
              >
                <Badge badgeContent={activeFilters.length} color="primary">
                  <FilterListIcon />
                </Badge>
              </IconButton>
            </span>
          </Tooltip>

          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="Project view tabs"
            variant="scrollable"
            scrollButtons="auto"
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab label="Kanban" {...a11yProps(0)} />
            <Tab label="Calendario" {...a11yProps(1)} />
            <Tab label="Gantt" {...a11yProps(2)} />
          </Tabs>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            gap: 1,
            width: { xs: "100%", sm: "auto" },
            "& .MuiButton-root": {
              flex: { xs: "1 1 120px", sm: "initial" },
              "@media (max-width: 599.95px)": { px: 1 },
              fontSize: { xs: 11, sm: 13 },
              whiteSpace: "nowrap",
            },
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{ color: "text.secondary" }}
          >
            Volver
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={openAddColumn}
            sx={{ mr: { xs: 0, sm: 1 } }}
            disabled={tabValue === 1}
          >
            Agregar Columna
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateTask}
          >
            Agregar Tarea
          </Button>
        </Box>
      </Paper>

      {/* Popovers */}
      {filterAnchor && (
        <KanbanFilterPopover
          anchorEl={filterAnchor}
          filters={filters}
          tags={tags}
          tasks={columns.flatMap((column) => column.tasks ?? [])}
          userId={userId}
          now={filterNow}
          onClose={() => setFilterAnchor(null)}
          onApply={(next) => {
            setFilters(next);
            setFilterAnchor(null);
          }}
        />
      )}

      {activeFilters.length > 0 && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
            flexShrink: 0,
            maxHeight: 90,
            overflowY: "auto",
            px: 0.5,
          }}
        >
          <Typography variant="caption" role="status" aria-live="polite">
            {visibleCount} de {totalTasks} tareas
          </Typography>
          {activeFilters.map((key) => {
            const label =
              key === "search"
                ? `Buscar: ${filters.search}`
                : key === "priorities"
                  ? `Prioridad: ${priorityOptions
                      .filter((option) =>
                        filters.priorities.includes(option.value),
                      )
                      .map((option) => option.label)
                      .join(", ")}`
                  : key === "statuses"
                    ? `Estado: ${statusOptions
                        .filter((option) =>
                          filters.statuses.includes(option.value),
                        )
                        .map((option) => option.label)
                        .join(", ")}`
                    : key === "assignment"
                      ? assignmentLabels[filters.assignment]
                      : key === "due"
                        ? dueLabels[filters.due]
                        : `Etiquetas: ${filters.tagIds.map((id) => tags.find((tag) => tag.id === id)?.name ?? `#${id}`).join(", ")}`;
            return (
              <Chip
                key={key}
                size="small"
                label={label}
                title={label}
                onDelete={() =>
                  setFilters((previous) => ({
                    ...previous,
                    [key]: emptyKanbanFilters()[key],
                  }))
                }
                sx={{ maxWidth: "100%", borderRadius: 2 }}
              />
            );
          })}
          <Button size="small" onClick={() => setFilters(emptyKanbanFilters())}>
            Limpiar filtros
          </Button>
          {visibleCount === 0 && (
            <Typography variant="caption" color="text.secondary">
              No hay coincidencias. Cambia o limpia los filtros.
            </Typography>
          )}
        </Box>
      )}

      <Popover
        open={!!addColumnAnchor}
        anchorEl={addColumnAnchor}
        onClose={closeAddColumn}
      >
        <ColumnForm
          handleRefreshData={refreshData}
          handleCloseAddColumn={closeAddColumn}
        />
      </Popover>

      {/* Kanban Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ height: "100%", minHeight: 0, overflow: "hidden" }}>
          <Board
            columns={columns}
            visibleTasks={activeFilters.length ? visibleTasks : undefined}
            tags={tags}
            handleDeleteColumn={deleteColumn}
            handleOpenModalDetailTask={openDetailTask}
            handleDragEnd={handleDragEnd}
          />
        </Box>
      </TabPanel>

      {/* Calendario Tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ height: "100%", minHeight: 0 }}>
          <CalendarPage
            tasks={filteredTasks}
            tags={tags}
            onTaskClick={openDetailTask}
          />
        </Box>
      </TabPanel>
      <TabPanel value={tabValue} index={2}>
        <Box sx={{ height: "100%", minHeight: 0 }}>
          <GanttView
            columns={columns}
            filteredTasks={filteredTasks}
            setColumns={setColumns}
            handleOpenModalDetailTask={openDetailTask}
            onRefresh={refreshData}
          />
        </Box>
      </TabPanel>
    </Box>
  );
};

export default ProjectBoard;
