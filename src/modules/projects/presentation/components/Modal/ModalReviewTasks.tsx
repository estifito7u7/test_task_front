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
  Stack,
  Chip,
  Card,
  CardContent,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import ArchiveRoundedIcon from "@mui/icons-material/ArchiveRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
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
import Http from "@/core/api/Http";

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

type ModalState = {
  modal_open_files_task: boolean;
  modal_open_files_project: boolean;
  modal_open_view_charts: boolean;
};

const ModalReviewTasks = ({ onClose, project }: Props) => {
  const auth = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const theme = useTheme();

  const [files, setFiles] = useState<FilesModel[]>([]);
  const [activeCompleteButton, setActiveCompleteButton] = useState(false);
  const [activeView, setActiveView] = useState(0);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [modalStates, setModalStates] = useState<ModalState>({
    modal_open_files_task: false,
    modal_open_files_project: false,
    modal_open_view_charts: false,
  });

  const openModal = (key: keyof ModalState) => {
    setModalStates((prev) => ({ ...prev, [key]: true }));
  };

  const closeModal = (key: keyof ModalState) => {
    setModalStates((prev) => ({ ...prev, [key]: false }));
  };

  const handleOpenFilesTask = (newFiles: FilesModel[]) => {
    setFiles(newFiles);
    openModal("modal_open_files_task");
  };

  const getAllFilesProject = async () => {
    try {
      const projectFiles = await reviewTaskService.getAllfilesByProject(project.id!);
      setFiles(projectFiles);
    } catch (error) {
      console.error("Error cargando archivos del proyecto", error);
      notify.error("No se pudieron cargar los archivos");
    }
  };

  const handleOpenFilesProject = async () => {
    await getAllFilesProject();
    openModal("modal_open_files_project");
  };

  const handleOpenViewCharts = () => {
    openModal("modal_open_view_charts");
  };

  const handleCompleteTaks = (active: boolean) => {
    setActiveCompleteButton(active);
  };

  const handleDownloadReviewPdf = async () => {
    if (project.id == null) {
      notify.error("No se encontro el proyecto");
      return;
    }

    try {
      setIsDownloadingPdf(true);
      const pdfBlob = await reviewTaskService.downloadReviewReportPdf(project.id);

      if (!(pdfBlob instanceof Blob) || pdfBlob.size === 0) {
        throw new Error("El reporte PDF esta vacio");
      }

      const safeProjectName = (project.name || "proyecto")
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "");
      const dateStamp = new Date().toISOString().slice(0, 10);
      const fileName = `informe_revision_${safeProjectName || "proyecto"}_${dateStamp}.pdf`;

      const objectUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);

      notify.success("PDF descargado correctamente");
    } catch (error) {
      console.error("Error descargando el PDF de evaluacion", error);
      notify.error("No se pudo descargar el PDF del proyecto");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleArchiveProject = async () => {
    if (project.id == null) {
      notify.error("No se encontró el proyecto");
      return;
    }

    try {
      setIsArchiving(true);
      await Http.post(
        `api/archived-projects/${project.id}/archive/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${auth.access}`,
          },
        }
      );

      setActiveView(0);
      navigate("/projects");
      notify.success("Proyecto archivado correctamente");
    } catch (error) {
      console.error("Error al archivar el proyecto", error);
      notify.error("No se pudo archivar el proyecto");
    } finally {
      setIsArchiving(false);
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
      <AppBar
        position="static"
        color="primary"
        elevation={0}
        sx={{
          bgcolor: "primary.main",
          color: "primary.contrastText",
          borderBottom: "1px solid",
          borderColor: "rgba(255,255,255,0.22)",
        }}
      >
        <Toolbar sx={{ minHeight: 68 }}>
          <IconButton edge="start" color="inherit" onClick={onClose}>
            <CloseIcon />
          </IconButton>

          <Box sx={{ ml: 1.5, flex: 1, minWidth: 0 }}>
            <Typography variant="h6" fontWeight={800} color="inherit">
              Evaluación de Tareas
            </Typography>
            <Typography
              variant="caption"
              color="inherit"
              sx={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
            >
              {project.name || "Proyecto sin nombre"}
            </Typography>
          </Box>

          <Chip
            label={activeCompleteButton ? "Lista para aprobar" : "Pendiente de completar"}
            color={activeCompleteButton ? "success" : "warning"}
            variant="filled"
            sx={{ fontWeight: 700, display: { xs: "none", sm: "inline-flex" ,color: theme.palette.text.primary } }}
          />
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {activeView === 0 && (
          <TasksReviewTab
            project={project}
            handleOpenFilesTask={handleOpenFilesTask}
            handleCompleteTaks={handleCompleteTaks}
            reviewActions={
              <Paper
                elevation={0}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  width: "100%",
                  
                  p: 1,
                }}
              >
             
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                 
                  sx={{ width: "100%" , height:"100%" }}
                >
                  
                  <Button
                    variant="outlined"
                    onClick={handleOpenViewCharts}
                    startIcon={<BarChartRoundedIcon />}
                    sx={{ textTransform: "none", borderRadius: 1.8 }}
                  >
                    Gráficos
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleOpenFilesProject}
                    startIcon={<FolderOpenRoundedIcon />}
                    sx={{ textTransform: "none", borderRadius: 1.8 }}
                  >
                    Ver evidencias
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveView(1)}
                    disabled={activeCompleteButton === false}
                    startIcon={<VisibilityRoundedIcon />}
                    sx={{ textTransform: "none", borderRadius: 1.8 }}
                  >
                    Aprobar revisión
                  </Button>

               
                </Stack>
              
                
              </Paper>
            }
          />
        )}

        {activeView === 1 && (
          <Box
            sx={{
              p: 2,
              width: "100%",
              height: "100%",
              overflowY: "auto",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Card
              sx={{
                width: "100%",
                maxWidth: 720,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                boxShadow: "0 12px 28px rgba(15,23,42,0.08)",
              }}
            >
              <CardContent sx={{ p: { xs: 2.2, md: 3 } }}>
                <Stack spacing={2} alignItems="center" textAlign="center">
                  <CheckCircleRoundedIcon color="success" sx={{ fontSize: 56 }} />
                  <Typography variant="h5" fontWeight={800}>
                    Revisión aprobada
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540 }}>
                    Todas las tareas están marcadas como buenas. Puedes volver a revisar,
                    descargar el informe profesional o archivar el proyecto.
                  </Typography>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: "100%" }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<ArrowBackRoundedIcon />}
                      onClick={() => setActiveView(0)}
                      sx={{ textTransform: "none", borderRadius: 1.8 }}
                    >
                      Volver a la evaluación
                    </Button>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={handleDownloadReviewPdf}
                      disabled={isDownloadingPdf}
                      startIcon={<PictureAsPdfRoundedIcon />}
                      sx={{ textTransform: "none", borderRadius: 1.8 }}
                    >
                      {isDownloadingPdf ? "Generando PDF..." : "Descargar informe PDF"}
                    </Button>
                    <Button
                      fullWidth
                      variant="contained"
                      color="error"
                      startIcon={<ArchiveRoundedIcon />}
                      onClick={handleArchiveProject}
                      disabled={isArchiving}
                      sx={{ textTransform: "none", borderRadius: 1.8 }}
                    >
                      {isArchiving ? "Archivando..." : "Archivar proyecto"}
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>

      <Dialog
        fullScreen
        open={modalStates.modal_open_files_task}
        onClose={() => closeModal("modal_open_files_task")}
        TransitionComponent={Transition}
      >
        <ModalViewFiles
          Mtfiles={files}
          onClose={() => closeModal("modal_open_files_task")}
          evidence={{}}
        />
      </Dialog>

      <Dialog
        fullScreen
        open={modalStates.modal_open_files_project}
        onClose={() => closeModal("modal_open_files_project")}
        TransitionComponent={Transition}
      >
        <ModalViewFiles
          Mtfiles={files}
          onClose={() => closeModal("modal_open_files_project")}
          evidence={{}}
        />
      </Dialog>

      <Dialog
        fullScreen
        open={modalStates.modal_open_view_charts}
        onClose={() => closeModal("modal_open_view_charts")}
        TransitionComponent={Transition}
      >
        <ModalProjectCharts
          project={project}
          onClose={() => closeModal("modal_open_view_charts")}
        />
      </Dialog>
    </Box>
  );
};

export default ModalReviewTasks;
