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

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination } = result;

    if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index))
      return;

    const sourceCol = columns.find(c => c.id!.toString() === source.droppableId);
    const destCol = columns.find(c => c.id!.toString() === destination.droppableId);
    if (!sourceCol || !destCol) return;

    const srcTasks = [...sourceCol.tasks!];
    const dstTasks = sourceCol === destCol ? srcTasks : [...destCol.tasks!];
    const [moved] = srcTasks.splice(source.index, 1);
    dstTasks.splice(destination.index, 0, moved);

    const updatedCols = columns.map(col => {
      if (col.id === sourceCol.id) return { ...col, tasks: srcTasks };
      if (col.id === destCol.id) return { ...col, tasks: dstTasks };
      return col;
    });

    const prev = [...columns];
    setColumns(updatedCols);
    dispatch(updateColumns(updatedCols));

    try {
      await axios.patch(`http://127.0.0.1:8000/api/tasks/${moved.id}/move/`, {
        column: Number(destination.droppableId),
        position: destination.index + 1,
      });
      await refreshData();
    } catch (err) {
      setColumns(prev);
      dispatch(updateColumns(prev));
      notify.error("Error moviendo tarea");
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





useEffect(() => {
  if (!token) {
    console.error("❌ No hay token para conectar WebSocket");
    return;
  }

  const socket = new WebSocket(`ws://localhost:8000/ws/notifications/?token=${token}`);
  socketRef.current = socket;

  socket.onopen = () => {
    console.log("✅ WebSocket conectado");
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log("📡 Mensaje recibido:", data);

      switch (data.type) {
        case "connected":
          console.log("🔗 Conectado al canal de notificaciones");
          break;

        case "project_reload":
          console.log("🔄 Recargando lista de proyectos");
          refreshData();  // 👈 Aquí haces la acción que refresca la lista de proyectos
          break;

        default:
          console.warn("⚠️ Tipo no manejado:", data.type);
      }
    } catch (error) {
      console.error("❌ Error al procesar mensaje WebSocket:", error);
    }
  };

  socket.onerror = (err) => {
    console.error("❌ Error en WebSocket:", err);
  };

  socket.onclose = () => {
    console.log("🔌 WebSocket cerrado");
  };

  // Cleanup al desmontar el componente
  return () => {
    socket.close();
  };
}, [token]); 




   useEffect(() => {
    if (!project.id) return;
 if (!token) {
    console.error("❌ No hay token para conectar WebSocket");
    return;
  }
    const socket = new WebSocket(`ws://localhost:8000/ws/projects/${project.id}/?token=${token}`);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("✅ WebSocket conectado");
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📡 Mensaje recibido:", data);

        switch (data.type) {
          case "connected":
            console.log("🔗 Conectado al canal del proyecto", data.project);
            break;

          case "task_updated":
          case "task_moved":
          case "task_deleted":
          case "task_duplicated":
          case "project_reload": // ✅ Cambio en columnas
            console.log("🔄 Recargando datos del proyecto por:", data.type);
            refreshData(); // 👈 Aquí recargas columnas, tareas, etc.
            break;

          default:
            console.warn("⚠️ Tipo no manejado:", data.type);
        }
      } catch (error) {
        console.error("❌ Error al procesar mensaje WebSocket:", error);
      }
    };

    socket.onerror = (err) => {
      console.error("❌ Error en WebSocket:", err);
    };

    socket.onclose = () => {
      console.log("🔌 WebSocket cerrado");
    };

    // Cleanup al desmontar
    return () => {
      socket.close();
    };
  }, [project.id]);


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
    <Box sx={{ flex: 1 , height:"78vh" }}>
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
