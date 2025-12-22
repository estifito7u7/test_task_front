import { useState } from "react";
import {
  Typography,
  Box,
  IconButton,
  AppBar,
  Toolbar,
  useTheme,
  Dialog,
  Slide,
  Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { TransitionProps } from "@mui/material/transitions";
import React from "react";

import ModalViewFiles from "./ModalViewFiles";
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";
import TasksReviewTab from "../Tabs/TaskReviewTabs/TasksReviewTab";
import reviewTaskService from "@/modules/projects/application/services/ReviewTaskService";
import { notify } from "@/core/ui/components/NotifyToast";
import axios from "axios";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { useNavigate } from "react-router-dom";
import ModalProjectCharts from "./ModalProjectCharts";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface Props {
  onClose: () => void;
  project: ProjectModel;
}

const ModalReviewTasks = ({ onClose, project }: Props) => {
  const auth = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate()
  const theme = useTheme();
  const [files, setFiles] = useState<FilesModel[]>([]);
  const [activeCompleteButtom, setActiveCompleteButtom] = useState<boolean>();
  const [modalStates, setModalStates] = useState({
    modal_open_files_task: false,
    modal_open_files_project:false,
    modal_open_view_charts:false
  });
  const [activeView, setActiveView] = useState(0);


  const handleOpenFilesTask = (files: FilesModel[]) => {
    setFiles(files);
    setModalStates((prev) => ({ ...prev, modal_open_files_task: true }));
  };
    const handleOpenFilesProject = async () => {
    await getAllFilesProject()
    setModalStates((prev) => ({ ...prev, modal_open_files_project: true }));
  };

      const handleOpenViewCharts = async () => {
    setModalStates((prev) => ({ ...prev, modal_open_view_charts: true }));
  };





  const handleCompleteTaks = (active:boolean) => {
  setActiveCompleteButtom(active)
  }


    const getAllFilesProject = async () => {
    try {
      const files = await reviewTaskService.getAllfilesByProject(
        project.id!
      );
      setFiles(files);
    } catch (error) {
      console.error("Error cargando historial", error);
      notify.error("No se pudo cargar el historial");
    }
  };


  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        bgcolor: theme.palette.background.default,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <AppBar position="static">
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={onClose}>
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6" fontWeight={700}>
            Evaluación de Tareas
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {activeView === 0 && 
        
        <>
        
            <Box
              sx={{
                position: "absolute",
                top: 74,
                left: 0,
                right: 50,
                zIndex: 10,
                display: "flex",
                justifyContent: "end",
                alignItems: "center",
                py: 1,
                gap: "10px",
              }}
            >

                <Button variant="contained" onClick={handleOpenViewCharts}>
              graficos
              </Button>
              <Button variant="contained" onClick={handleOpenFilesProject}>
                Siempre activo
              </Button>
              <Button
                variant="contained"
                onClick={() => setActiveView(1)}
                disabled={!activeCompleteButtom}
              >
                Solo si todo está en bueno
              </Button>
            </Box>
            <TasksReviewTab project={project} handleOpenFilesTask={handleOpenFilesTask} handleCompleteTaks={handleCompleteTaks} />
        </>
        
        
        }

        {activeView === 1 && (
          <Box
    sx={{
      p: 3,
      width: "100%",
      height: "100%",
      overflowY: "auto",
      bgcolor: theme.palette.background.paper,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
    }}
  >
    <Typography sx={{ mb: 2 }}>
      Tu proyecto se ha revisado correctamente
    </Typography>

    <Button variant="outlined" onClick={() => setActiveView(0)}>
      Volver a la evaluación
    </Button>

  <Button
  variant="contained"
  color="error"
  onClick={async () => {
    try {
    await axios.post(
  `http://127.0.0.1:8000/api/projects/${project.id!}/archive/`,
  {}, // cuerpo vacío
  {
    headers: {
      Authorization: `JWT ${auth.access}`, 
    },
  }



);

          setActiveView(0)
        navigate("projects")
      notify.success("Proyecto archivado correctamente");
      // onClose(); // cerrar modal después de archivar
    } catch (error) {
      console.error("Error al archivar el proyecto", error);
      notify.error("No se pudo archivar el proyecto");
    }
  }}
>
  Archivar proyecto
</Button>

  </Box>
        )}
      </Box>

      <Dialog
        fullScreen
        open={modalStates.modal_open_files_task}
        onClose={() => setModalStates({ modal_open_files_task: false })}
        TransitionComponent={Transition}
      >
        <ModalViewFiles
          Mtfiles={files}
          onClose={() => setModalStates({ modal_open_files_task: false })}
          evidence={{}}
        />
      </Dialog>

       <Dialog
        fullScreen
        open={modalStates.modal_open_files_project}
        onClose={() => setModalStates({ modal_open_files_project: false })}
        TransitionComponent={Transition}
      >
        <ModalViewFiles
          Mtfiles={files}
          onClose={() => setModalStates({ modal_open_files_project: false })}
          evidence={{}}
        />
      </Dialog>


        <Dialog
        fullScreen
        open={modalStates.modal_open_view_charts}
        onClose={() => setModalStates({ modal_open_view_charts: false })}
        TransitionComponent={Transition}
      >
      <ModalProjectCharts project={project} onClose={() => setModalStates({ modal_open_view_charts: false })}/>
      </Dialog>
    </Box>
  );
};

export default ModalReviewTasks;
