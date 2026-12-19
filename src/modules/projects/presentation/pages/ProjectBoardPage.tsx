import React, { useEffect, useState, useRef } from 'react';
import { DropResult } from '@hello-pangea/dnd';
import { ColumnModel } from '../../domain/models/ColumnModel';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import FilterListIcon from '@mui/icons-material/FilterList';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/main/store/store';
import { updateColumns, updateProject } from '../slice/projectSlice';
import axios from 'axios';
import ColumnForm from '../components/Forms/ColumnForm';
import CustomModal from '@/core/ui/components/Modal';
import projectService from '../../application/services/ProjectService';
import columnService from '../../application/services/ColumnsService';
import { notify } from '@/core/ui/components/NotifyToast';
import TaskForm from '../components/Forms/TaskForm';
import { TaskModel } from '../../domain/models/TaskModel';
import ModalDetailTask from '../components/Modal/ModalDetailTask';
import tasksService from '../../application/services/TasksService';
import TaskMoveProject from '../components/Forms/TaskMoveProject';
import { TagModel } from '../../domain/models/TagModel';
import tagsService from '../../application/services/TagsService';
import Board from '../components/Board/Board';
import { useNavigate } from 'react-router-dom';
import AddIcon from "@mui/icons-material/Add";



import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Paper from '@mui/material/Paper';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import {  useTheme } from '@mui/material';
import GanttView from './GanttView';
import CalendarPage from './CalendarPage';
import Http from '@/core/api/Http';
import { useWebSocket } from '@/core/websocket';



function a11yProps(index: number) {
  return {
    id: `project-tab-${index}`,
    'aria-controls': `project-tabpanel-${index}`,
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
      style={{ height: '100%'  }}
    >
      {value === index && <Box sx={{ height: '100%', p: 0 }}>{children}</Box>}
    </div>
  );
}

const ProjectBoard: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.access);
  const project = useSelector((state: RootState) => state.project);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const [columns, setColumns] = useState<ColumnModel[]>(project.columns || []);
  const [tags, setTags] = useState<TagModel[]>([]);
  const [task, setTask] = useState<TaskModel>({});

  const socketRef = useRef<WebSocket | null>(null);
  // UI States
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [addColumnAnchor, setAddColumnAnchor] = useState<null | HTMLElement>(null);
  const [modalStates, setModalStates] = useState({
    modal_create_task: false,
    modal_detail_task: false,
    modal_move_task_project: false,
  });

  useEffect(() => {
console.log(token)
  }, [token]);

  // Estado para pestañas
  const [tabValue, setTabValue] = useState(0);
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const fetchTags = async () => {
    try {
      const t = await tagsService.getTags(project.id!);
      setTags(t.results);
    } catch {
      notify.error("Error al cargar etiquetas");
    }
  };

  const refreshData = async () => {
    const prj = await projectService.getProject(project.id!);
  
    dispatch(updateProject(prj!));
    dispatch(updateColumns(prj!.columns));
  };

const handleDragEnd = async ({ source, destination }: DropResult): Promise<void> => {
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
    col => col.id?.toString() === source.droppableId
  );

  const destinationColumnIndex = columns.findIndex(
    col => col.id?.toString() === destination.droppableId
  );

  if (sourceColumnIndex === -1 || destinationColumnIndex === -1) return;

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
  const [movedTask] = newSourceTasks.splice(source.index, 1);

  if (!movedTask) return;

  const movingToCompleted = destination.droppableId === completedColumn?.id?.toString();
  if (movingToCompleted) {
    const blockers = (movedTask.dependencies || [])
      .map((dependencyId) => allTasks.find((task) => task.id === dependencyId))
      .filter((task): task is TaskModel => !!task && task.status !== "Completed");

    if (blockers.length > 0) {
      const blockerNames = blockers
        .map((task) => task.name || `#${task.id}`)
        .join(", ");
      notify.error(`No puedes completar esta tarea. Dependencias pendientes: ${blockerNames}`);
      return;
    }
  }

  newDestinationTasks.splice(destination.index, 0, movedTask);

  // 6. Crear nuevo estado inmutable
  const newColumns = columns.map((col, index) => {
    if (index === sourceColumnIndex)
      return { ...col, tasks: newSourceTasks };

    if (index === destinationColumnIndex)
      return { ...col, tasks: newDestinationTasks };

    return col;
  });

  // 7. Optimistic update
  setColumns(newColumns);
  dispatch(updateColumns(newColumns));

  try {
    // 8. Persistir en backend
    await Http.patch(
      `/api/tasks/${movedTask.id}/move/`,
      {
        column: Number(destination.droppableId),
        position: destination.index + 1,
      }
    );

    // 9. Sync con servidor
    await refreshData();

  } catch (error) {

    console.error("Move task error:", error);

    // 10. Rollback seguro
    setColumns(previousColumns);
    dispatch(updateColumns(previousColumns));

    if (axios.isAxiosError(error) && typeof error.response?.data?.error === "string") {
      notify.error(error.response.data.error);
      return;
    }
    notify.error("No se pudo mover la tarea");
  }
};




  // UI Handlers
  const openAddColumn = (e: React.MouseEvent<HTMLElement>) => setAddColumnAnchor(e.currentTarget);
  const closeAddColumn = () => setAddColumnAnchor(null);

  const closeModals = () =>
    setModalStates({
      modal_create_task: false,
      modal_detail_task: false,
      modal_move_task_project: false,
    });

  const openCreateTask = () => {
    setTask({});
    setModalStates(prev => ({ ...prev, modal_create_task: true }));
  };

  const editTask = (t: TaskModel) => {
    setTask(t);
    setModalStates(prev => ({ ...prev, modal_create_task: true }));
  };

  const openDetailTask = (t: TaskModel) => {
    setTask(t);
    setModalStates(prev => ({ ...prev, modal_detail_task: true }));
  };

  const openMoveTask = () => {
    setModalStates(prev => ({ ...prev, modal_move_task_project: true }));
  };

  const deleteColumn = async (col: ColumnModel) => {
    try {
      await columnService.deleteColumn(col.id!);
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

  useEffect(() => {
    fetchTags();
  }, []);



useWebSocket(
  "/ws/notifications/",
  token,
  (data) => {
    console.log("📡 Mensaje recibido:", data);

    switch (data.type) {
      case "connected":
        console.log("🔗 Conectado al canal de notificaciones");
        break;

      case "project_reload":
        console.log("🔄 Recargando lista de proyectos");
        refreshData();
        break;

      default:
        console.warn("⚠️ Tipo no manejado:", data.type);
    }
  }
);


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
      case "project_reload":
        console.log("🔄 Recargando datos del proyecto por:", data.type);
        refreshData();
        break;

      default:
        console.warn("⚠️ Tipo no manejado:", data.type);
    }
  }
);


  useEffect(() => {
    !project.active && navigate("/projects")
  
  }, [project.active])
  






  const priorityColor = (priority?: string) => {
    switch (priority) {
      case "High":
        return theme.palette.error.main;     // rojo tema
      case "Medium":
        return theme.palette.warning.main;   // amarillo tema
      case "Low":
        return theme.palette.success.main;   // verde tema
      default:
        return theme.palette.primary.main;   // azul tema
    }
  };

  return (
   <Box sx={{ height: '84vh', display: 'flex', flexDirection: 'column' }}>

  {/* Modales */}
  <CustomModal open={modalStates.modal_create_task} onClose={closeModals} widthModal="600px">
    <TaskForm handleCloseModal={closeModals} handleRefreshData={refreshData} objUpdate={task} />
  </CustomModal>

  <CustomModal open={modalStates.modal_detail_task} onClose={closeModals} widthModal="700px">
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

  <CustomModal open={modalStates.modal_move_task_project} onClose={closeModals} widthModal="500px">
    <TaskMoveProject task={task} handleRefreshData={refreshData} onClose={closeModals} />
  </CustomModal>

  {/* Tabs Header */}
   <Paper
        elevation={2}
        sx={{
          borderRadius: 3,
          mb: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 1,
          flexWrap: "wrap",
          gap: 1,
        }}
      >
  {/* contenido */}

    <Box display={"flex"}>
      <IconButton
        onClick={e => setFilterAnchor(e.currentTarget)}
        disabled={tabValue === 1} // 👉 Deshabilitamos filtros en modo calendario
      >
        <FilterListIcon />
      </IconButton>

      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        aria-label="Project view tabs"
        textColor="primary"
        indicatorColor="primary"
      >
        <Tab label="Kanban" {...a11yProps(0)} />
        <Tab label="Calendario" {...a11yProps(1)} />
        <Tab label="Gantt" {...a11yProps(2)} />
      </Tabs>
    </Box>

    <Box>
      <Button variant="contained"  color='secondary'  startIcon={<AddIcon />} onClick={openAddColumn} sx={{ mr: 1 }} disabled={tabValue === 1}>
        Agregar Columna
      </Button>
      <Button variant="contained"    startIcon={<AddIcon />} onClick={openCreateTask}>
        Agregar Tarea
      </Button>
    </Box>
  </Paper>


  {/* Popovers */}
  <Popover open={!!filterAnchor} anchorEl={filterAnchor} onClose={() => setFilterAnchor(null)}>
    <Box sx={{ p: 2, minWidth: 200 }}>
      <Typography variant="h6">Filtros</Typography>
    </Box>
  </Popover>

  <Popover open={!!addColumnAnchor} anchorEl={addColumnAnchor} onClose={closeAddColumn}>
    <ColumnForm handleRefreshData={refreshData} handleCloseAddColumn={closeAddColumn} />
  </Popover>

  {/* Kanban Tab */}
  <TabPanel value={tabValue} index={0} >
    <Box sx={{ flex: 1 , height:"78vh" , overflowX:"auto" }}>
      <Board
        columns={columns}
        tags={tags}
        handleDeleteColumn={deleteColumn}
        handleOpenModalDetailTask={openDetailTask}
        handleDragEnd={handleDragEnd}
      />
    </Box>
  </TabPanel>

  {/* Calendario Tab */}
  <TabPanel value={tabValue} index={1} sx={{ flex: 1, display: 'flex', flexDirection: 'column'}}>
 <Box sx={{ height: "76vh"}}>
    
      <CalendarPage
        tasks={columns.flatMap(col => col.tasks || [])}
        tags={tags}
        onTaskClick={openDetailTask}
      />
 

    </Box>
  </TabPanel>
<TabPanel value={tabValue} index={2}>
  <Box sx={{ height: '78vh' }}>  
    <GanttView
   columns={columns}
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
