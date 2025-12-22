// import React, { useEffect, useRef, useState } from "react";
// import {
//   Box,
//   Grid,
//   TextField,
//   Button,
//   Dialog,
//   Slide,
//   Stack,
//   Popover,
//   Typography,
//   Paper,
//   InputAdornment,
//   Pagination,
//   Divider,
// } from "@mui/material";
// import AddIcon from "@mui/icons-material/Add";
// import GroupAddIcon from "@mui/icons-material/GroupAdd";
// import SearchIcon from "@mui/icons-material/Search";
// import { TransitionProps } from "@mui/material/transitions";
// import { ProjectModel } from "../../domain/models/ProjectModel";
// import projectService from "../../application/services/ProjectService";
// import { notify } from "@/core/ui/components/NotifyToast";
// import ProjectCard from "../components/Cards/ProjectCard";
// import { useAsync } from "@/core/hooks/useAsync";
// import PendingActionsIcon from "@mui/icons-material/PendingActions";
// import AssignmentIcon from "@mui/icons-material/Assignment";
// import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
// import CustomModal from "@/core/ui/components/Modal";
// import ProjectForm from "../components/Forms/ProjectForm";
// import ModalDetailProject from "../components/Modal/ModalDetailProject";
// import axios from "axios";
// import ModalReviewTasks from "../components/Modal/ModalReviewTasks";
// import { useSelector } from "react-redux";
// import { RootState } from "@/main/store/store";

// const Transition = React.forwardRef(function Transition(
//   props: TransitionProps & { children: React.ReactElement },
//   ref: React.Ref<unknown>
// ) {
//   return <Slide direction="up" ref={ref} {...props} />;
// });

// const ProjectsPage = () => {
//   const token = useSelector((state: RootState) => state.auth.access);
//   const [projects, setProjects] = useState<ProjectModel[]>([]);
//   const [project, setProject] = useState<ProjectModel>({});
//   const [search, setSearch] = useState("");
//   const socketRef = useRef<WebSocket | null>(null);
//   const [joinCode, setJoinCode] = useState("");
//   const [widthModal, setWidthModel] = useState<boolean>();
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
//   const [page, setPage] = useState(1);
//   const [count, setCount] = useState(0);
//   const [totalPages, setTotalPages] = useState(1);
//   const openPopover = Boolean(anchorEl);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const ITEMS_PER_PAGE = 8;

//   // MODALES
//   const [modalStates, setModalStates] = useState({
//     modal_create_project: false,
//     modal_detail_project: false,
//     modal_review_tasks: false,
//   });

//   const getProjects = async (pageNumber = 1) => {
//     try {
//       setLoading(true);
//       const res = await projectService.getProjects(
//         pageNumber,
//         ITEMS_PER_PAGE,
//         search
//       );
//       setProjects(res.results);
//       setPage(pageNumber);
//       setCount(res.count)
//       setTotalPages(Math.ceil(res.count / ITEMS_PER_PAGE));
//     } catch (error) {
//       console.error("Error fetching projects:", error);
//       setError("Failed to load projects. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getProjects();
//   }, []);

//   useEffect(() => {
//     getProjects(1);
//   }, [search]);

//   const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handlePopoverClose = () => {
//     setAnchorEl(null);
//   };

//   const handleWidthModel = (state: boolean) => {
//     console.log(state);
//     setWidthModel(state);
//   };

//   const handleCloseModals = () =>
//     setModalStates({
//       modal_create_project: false,
//       modal_detail_project: false,
//       modal_review_tasks: false,
//     });

//   // Manejo modales igual que antes...
//   const handleRefreshData = async () => {
//     const res = await getProjects();
//     setProjects(res.results);
//   };

//   const loadProject = async () => {
//     try {
//       const response = await axios.get(`/api/projects/${project.id}/`);
//       setProject(response.data.results);
//     } catch (error) {
//       console.error("Error al cargar proyecto", error);
//     }
//   };

//   const handleCreateProject = () => {
//     setModalStates((prev) => ({ ...prev, modal_create_project: true }));
//     setProject({});
//   };

//   const handleReviewProject = (prop: ProjectModel) => {
//     setModalStates((prev) => ({ ...prev, modal_review_tasks: true }));
//     setProject(prop);
//   };

//   const handleSeeMoreProject = (prop: ProjectModel) => {
//     setModalStates((prev) => ({ ...prev, modal_detail_project: true }));
//     setProject(prop);
//   };

//   const handleJoinToCreated = async () => {
//     if (!joinCode.trim()) {
//       notify.error("Ingresa un código válido");
//       return;
//     }
//     try {
//       await projectService.postInviteCode({ code: joinCode });
//       notify.success("Te has unido al proyecto exitosamente");
//       setJoinCode("");
//       handlePopoverClose();
//       handleRefreshData();
//     } catch (error: any) {
//       notify.error(
//         error?.response?.data?.detail || "Error al unirse al proyecto"
//       );
//     }
//   };

//   const handleJoinToPending = async () => {
//     if (!joinCode.trim()) {
//       notify.error("Ingresa un código válido");
//       return;
//     }

//     try {
//       await projectService.postJoinCode({ code: joinCode });
//       notify.success("Código válido, usuarios invitados cargados");
//       setJoinCode("");
//       handlePopoverClose();
//       handleRefreshData();
//     } catch (error: any) {
//       notify.error(
//         error?.response?.data?.detail || "Error al validar el código"
//       );
//     }
//   };

//   useEffect(() => {
//     if (!token) {
//       console.error("❌ No hay token para conectar WebSocket");
//       return;
//     }

//     const socket = new WebSocket(
//       `ws://localhost:8000/ws/notifications/?token=${token}`
//     );
//     socketRef.current = socket;

//     socket.onopen = () => {
//       console.log("✅ WebSocket conectado");
//     };

//     socket.onmessage = (event) => {
//       try {
//         const data = JSON.parse(event.data);
//         console.log("📡 Mensaje recibido:", data);

//         switch (data.type) {
//           case "connected":
//             console.log("🔗 Conectado al canal de notificaciones");
//             break;

//           case "project_reload":
//             console.log("🔄 Recargando lista de proyectos");
//             handleRefreshData(); // 👈 Aquí haces la acción que refresca la lista de proyectos
//             break;

//           default:
//             console.warn("⚠️ Tipo no manejado:", data.type);
//         }
//       } catch (error) {
//         console.error("❌ Error al procesar mensaje WebSocket:", error);
//       }
//     };

//     socket.onerror = (err) => {
//       console.error("❌ Error en WebSocket:", err);
//     };

//     socket.onclose = () => {
//       console.log("🔌 WebSocket cerrado");
//     };

//     // Cleanup al desmontar el componente
//     return () => {
//       socket.close();
//     };
//   }, [token]);

//   return (
//     <Box sx={{ width: "100%", p: { xs: 1, sm: 2, md: 3 } }}>
//       {/* ...resto de UI igual... */}
//       <Typography variant="h4" fontWeight={700} gutterBottom>
//         Proyectos
//       </Typography>
//       <Paper
//         elevation={2}
//         sx={{
//           borderRadius: 3,
//           mb: 3,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           p: 1,
//           flexWrap: "wrap",
//           gap: 1,
//         }}
//       >
//         <TextField
//           placeholder="Buscar Proyectos..."
//           variant="outlined"
//           size="small"
//           fullWidth
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           sx={{
//             borderRadius: 8,
//             backgroundColor: (theme) => theme.palette.background.paper,
//             width: { xs: "100%", sm: 250 },
//             "& .MuiOutlinedInput-root": {
//               borderRadius: 8,
//               paddingRight: 0,
//               "& fieldset": {
//                 borderColor: (theme) => theme.palette.divider,
//               },
//               "&:hover fieldset": {
//                 borderColor: (theme) => theme.palette.primary.main,
//               },
//               "&.Mui-focused fieldset": {
//                 borderColor: (theme) => theme.palette.primary.main,
//                 borderWidth: 2,
//               },
//             },
//             "& .MuiInputBase-input": {
//               padding: "10.5px 14px",
//             },
//           }}
//           InputProps={{
//             startAdornment: (
//               <InputAdornment position="start">
//                 <SearchIcon color="action" />
//               </InputAdornment>
//             ),
//           }}
//         />

//         <Box gap={2} display="flex">
//             <Button
//             size="small"
//             variant="contained"
//             color="secondary"
//             startIcon={<GroupAddIcon />}
//             onClick={handlePopoverOpen}
//           >
//             Unirse a un proyecto
//           </Button>
//           <Button
//             size="small"
//             variant="contained"
//             color="secondary"
//             startIcon={<GroupAddIcon />}
//             onClick={handlePopoverOpen}
//           >
//             Unirse a un proyecto
//           </Button>
//           <Button
//             size="small"
//             color="primary"
//             variant="contained"
//             startIcon={<AddIcon />}
//             onClick={handleCreateProject}
//             sx={{ whiteSpace: "nowrap", ml: 1 }}
//           >
//             Crear Proyecto
//           </Button>
//         </Box>
//       </Paper>

//       <Grid container spacing={2}>
//         {projects.length > 0 ? (
//           projects.map((project) => (
//             <Grid item xs={12} sm={6} md={4} lg={3} key={project.id}>
//               <ProjectCard
//                 project={project}
//                 handleDelete={async (p) => {
//                   await projectService.deleteProject(p.id!);
//                   setProjects((prev) => prev.filter((pr) => pr.id !== p.id));
//                 }}
//                 handleReviewProject={handleReviewProject}
//                 handleUpdate={(p) => {
//                   setModalStates((prev) => ({
//                     ...prev,
//                     modal_create_project: true,
//                   }));
//                   setProject(p);
//                 }}
//                 handleSeeMoreProject={(p) => {
//                   setModalStates((prev) => ({
//                     ...prev,
//                     modal_detail_project: true,
//                   }));
//                   setProject(p);
//                 }}
//               />
//             </Grid>
//           ))
//         ) : (
//           <Box sx={{ width: "100%", textAlign: "center", mt: 3 }}>
//             No se encontraron proyectos
//           </Box>
//         )}
//       </Grid>

//       {count >= 5  && (
//         <Box
//           sx={{
//             position: "relative",

//             bottom: -45,
//             left: 0,
//             right: 0,
//             display: "flex",
//             justifyContent: "center",
//           }}
//         >
//           <Paper
//             elevation={2}
//             sx={{
//               width: "100%",
//               borderRadius: 3,
//               p: 1,
//               display: "flex",
//               justifyContent: "center",
//             }}
//           >
//             <Pagination
//               count={totalPages}
//               page={page}
//               onChange={(_e, value) => getProjects(value)}
//               color="primary"
//               variant="outlined"
//               shape="rounded"
//               siblingCount={1}
//               boundaryCount={1}
//               size="large"
//             />
//           </Paper>
//         </Box>
//       )}

//       {/* POPOVER */}
//       <Popover
//         open={openPopover}
//         anchorEl={anchorEl}
//         onClose={handlePopoverClose}
//         anchorOrigin={{
//           vertical: "bottom",
//           horizontal: "left",
//         }}
//       >
//         <Box p={3} sx={{ width: 320, maxWidth: 320 }}>
//           {/* Título con ícono */}
//           <Stack direction="row" alignItems="center" spacing={1} mb={2}>
//             <AssignmentIcon color="primary" />
//             <Typography variant="h6">Unirse a un proyecto</Typography>
//           </Stack>

//           {/* Input */}
//           <TextField
//             fullWidth
//             value={joinCode}
//             onChange={(e) => setJoinCode(e.target.value)}
//             label="Código del proyecto"
//             size="small"
//             variant="outlined"
//             placeholder="Ej: ABC123"
//           />

//           <Divider sx={{ my: 2 }} />

//           {/* Subtítulo */}
//           <Typography
//             variant="body2"
//             sx={{ color: "text.secondary" }}
//             gutterBottom
//           >
//             Selecciona el tipo de proyecto al que deseas unirte:
//           </Typography>

//           {/* Botones con iconos */}
//           <Stack direction="row" spacing={2} mt={2}>
//             <Button
//               variant="outlined"
//               color="primary"
//               startIcon={<CheckCircleOutlineIcon />}
//               onClick={handleJoinToPending}
//               sx={{ flex: 1, textTransform: "none", fontSize: "0.875rem" }}
//               fullWidth
//             >
//               Proyecto Creado
//             </Button>
//             <Button
//               variant="contained"
//               color="secondary"
//               startIcon={<PendingActionsIcon />}
//               onClick={handleJoinToCreated}
//               fullWidth
//               sx={{ flex: 1, textTransform: "none", fontSize: "0.875rem" }}
//             >
//               En Creación
//             </Button>
//           </Stack>
//         </Box>
//       </Popover>
//       {/* Modales iguales a los que ya tienes */}
//       <CustomModal
//         open={modalStates.modal_create_project}
//         onClose={handleCloseModals}
//         widthModal={widthModal ? "85%" : "700px"}
//       >
//         <ProjectForm
//           handleRefreshData={() =>
//             getProjects().then((res) => setProjects(res.results))
//           }
//           handleCloseModal={handleCloseModals}
//           project={project}
//           handleWidthModel={handleWidthModel}
//         />
//       </CustomModal>

//       <Dialog
//         fullScreen
//         open={modalStates.modal_detail_project}
//         onClose={handleCloseModals}
//         TransitionComponent={Transition}
//       >
//         <ModalDetailProject
//           project={project}
//           onRefresh={() =>
//             getProjects().then((res) => setProjects(res.results))
//           }
//           onClose={handleCloseModals}
//         />
//       </Dialog>

//       <Dialog
//         fullScreen
//         open={modalStates.modal_review_tasks}
//         onClose={handleCloseModals}
//         TransitionComponent={Transition}
//       >
//         <ModalReviewTasks onClose={handleCloseModals} project={project} />
//       </Dialog>
//     </Box>
//   );
// };

// export default ProjectsPage;

import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Dialog,
  Slide,
  Stack,
  Popover,
  Typography,
  Paper,
  InputAdornment,
  Pagination,
  Divider,
  Chip,
  Avatar,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import SearchIcon from "@mui/icons-material/Search";
import { TransitionProps } from "@mui/material/transitions";
import { ProjectModel } from "../../domain/models/ProjectModel";
import projectService from "../../application/services/ProjectService";
import { notify } from "@/core/ui/components/NotifyToast";
import ProjectCard from "../components/Cards/ProjectCard";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CustomModal from "@/core/ui/components/Modal";
import ProjectForm from "../components/Forms/ProjectForm";
import ModalDetailProject from "../components/Modal/ModalDetailProject";
import axios from "axios";
import ModalReviewTasks from "../components/Modal/ModalReviewTasks";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import CloseIcon from "@mui/icons-material/Close";
import ModalGroups from "../components/Modal/ModalGroups";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const ProjectsPage = () => {
  const token = useSelector((state: RootState) => state.auth.access);
  const [projects, setProjects] = useState<ProjectModel[]>([]);
  const [project, setProject] = useState<ProjectModel>({});
  const [search, setSearch] = useState("");
  const socketRef = useRef<WebSocket | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [widthModal, setWidthModel] = useState<boolean>();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const openPopover = Boolean(anchorEl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ITEMS_PER_PAGE = 8;

  // MODALES
  const [modalStates, setModalStates] = useState({
    modal_create_project: false,
    modal_detail_project: false,
    modal_review_tasks: false,
    modal_groups: false,
  });

  const getProjects = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const res = await projectService.getProjects(
        pageNumber,
        ITEMS_PER_PAGE,
        search
      );
      setProjects(res.results);
      setPage(pageNumber);
      setCount(res.count);
      setTotalPages(Math.ceil(res.count / ITEMS_PER_PAGE));
    } catch (error) {
      console.error("Error fetching projects:", error);
      setError("Failed to load projects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProjects();
  }, []);

  useEffect(() => {
    getProjects(1);
  }, [search]);

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const handleWidthModel = (state: boolean) => {
    console.log(state);
    setWidthModel(state);
  };

  const handleCloseModals = () =>
    setModalStates({
      modal_create_project: false,
      modal_detail_project: false,
      modal_review_tasks: false,
      modal_groups: false,
    });

  const handleRefreshData = async () => {
    const res = await getProjects();
    setProjects(res.results);
  };

  const loadProject = async () => {
    try {
      const response = await axios.get(`/api/projects/${project.id}/`);
      setProject(response.data.results);
    } catch (error) {
      console.error("Error al cargar proyecto", error);
    }
  };

  const handleCreateProject = () => {
    setModalStates((prev) => ({ ...prev, modal_create_project: true }));
    setProject({});
  };

  const handleReviewProject = (prop: ProjectModel) => {
    setModalStates((prev) => ({ ...prev, modal_review_tasks: true }));
    setProject(prop);
  };

  const handleSeeMoreProject = (prop: ProjectModel) => {
    setModalStates((prev) => ({ ...prev, modal_detail_project: true }));
    setProject(prop);
  };

  const handleJoinToCreated = async () => {
    if (!joinCode.trim()) {
      notify.error("Ingresa un código válido");
      return;
    }
    try {
      await projectService.postInviteCode({ code: joinCode });
      notify.success("Te has unido al proyecto exitosamente");
      setJoinCode("");
      handlePopoverClose();
      handleRefreshData();
    } catch (error: any) {
      notify.error(
        error?.response?.data?.detail || "Error al unirse al proyecto"
      );
    }
  };

  const handleJoinToPending = async () => {
    if (!joinCode.trim()) {
      notify.error("Ingresa un código válido");
      return;
    }
    try {
      await projectService.postJoinCode({ code: joinCode });
      notify.success("Código válido, usuarios invitados cargados");
      setJoinCode("");
      handlePopoverClose();
      handleRefreshData();
    } catch (error: any) {
      notify.error(
        error?.response?.data?.detail || "Error al validar el código"
      );
    }
  };

  // NUEVO: Abrir modal de grupos
  const handleOpenGroupsModal = () => {
    setModalStates((prev) => ({ ...prev, modal_groups: true }));
  };

  useEffect(() => {
    if (!token) {
      console.error("No hay token para conectar WebSocket");
      return;
    }
    const socket = new WebSocket(
      `ws://localhost:8000/ws/notifications/?token=${token}`
    );
    socketRef.current = socket;
    socket.onopen = () => console.log("WebSocket conectado");
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "project_reload") {
          handleRefreshData();
        }
      } catch (error) {
        console.error("Error al procesar mensaje WebSocket:", error);
      }
    };
    return () => socket.close();
  }, [token]);

  return (
    <Box sx={{ width: "100%", p: { xs: 1, sm: 2, md: 3 } }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Proyectos
      </Typography>

      <Paper
        elevation={2}
        sx={{
          borderRadius: 3,
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 1,
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <TextField
          placeholder="Buscar Proyectos..."
          variant="outlined"
          size="small"
          fullWidth
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            borderRadius: 8,
            backgroundColor: (theme) => theme.palette.background.paper,
            width: { xs: "100%", sm: 250 },
            "& .MuiOutlinedInput-root": {
              borderRadius: 8,
              paddingRight: 0,
              "& fieldset": { borderColor: (theme) => theme.palette.divider },
              "&:hover fieldset": {
                borderColor: (theme) => theme.palette.primary.main,
              },
              "&.Mui-focused fieldset": {
                borderColor: (theme) => theme.palette.primary.main,
                borderWidth: 2,
              },
            },
            "& .MuiInputBase-input": { padding: "10.5px 14px" },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        <Box gap={2} display="flex">
          {/* BOTÓN GRUPOS AHORA ABRE MODAL */}
          <Button
            size="small"
            variant="contained"
            color="secondary"
            startIcon={<Diversity3Icon />}
            onClick={handleOpenGroupsModal}
          >
            Grafos
          </Button>
          <Button
            size="small"
            variant="contained"
            color="secondary"
            startIcon={<GroupAddIcon />}
            onClick={handlePopoverOpen}
          >
            Unirse a un proyecto
          </Button>
          <Button
            size="small"
            color="primary"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateProject}
            sx={{ whiteSpace: "nowrap", ml: 1 }}
          >
            Crear Proyecto
          </Button>
        </Box>
      </Paper>

      {/* === TU GRID DE PROYECTOS (sin cambios) === */}
      <Grid container spacing={2}>
        {projects.length > 0 ? (
          projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={project.id}>
              <ProjectCard
                project={project}
                handleDelete={async (p) => {
                  await projectService.deleteProject(p.id!);
                  setProjects((prev) => prev.filter((pr) => pr.id !== p.id));
                }}
                handleReviewProject={handleReviewProject}
                handleUpdate={(p) => {
                  setModalStates((prev) => ({
                    ...prev,
                    modal_create_project: true,
                  }));
                  setProject(p);
                }}
                handleSeeMoreProject={(p) => {
                  setModalStates((prev) => ({
                    ...prev,
                    modal_detail_project: true,
                  }));
                  setProject(p);
                }}
              />
            </Grid>
          ))
        ) : (
          <Box sx={{ width: "100%", textAlign: "center", mt: 3 }}>
            No se encontraron proyectos
          </Box>
        )}
      </Grid>

      {/* === PAGINACIÓN (sin cambios) === */}
      {count >= 5 && (
        <Box
          sx={{
            position: "relative",
            bottom: -45,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Paper
            elevation={2}
            sx={{
              width: "100%",
              borderRadius: 3,
              p: 1,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_e, value) => getProjects(value)}
              color="primary"
              variant="outlined"
              shape="rounded"
              siblingCount={1}
              boundaryCount={1}
              size="large"
            />
          </Paper>
        </Box>
      )}

      {/* === TU POPOVER ORIGINAL (sin cambios) === */}
      <Popover
        open={openPopover}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box p={3} sx={{ width: 320, maxWidth: 320 }}>
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <AssignmentIcon color="primary" />
            <Typography variant="h6">Unirse a un proyecto</Typography>
          </Stack>
          <TextField
            fullWidth
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            label="Código del proyecto"
            size="small"
            variant="outlined"
            placeholder="Ej: ABC123"
          />
          <Divider sx={{ my: 2 }} />
          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
            gutterBottom
          >
            Selecciona el tipo de proyecto al que deseas unirte:
          </Typography>
          <Stack direction="row" spacing={2} mt={2}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<CheckCircleOutlineIcon />}
              onClick={handleJoinToPending}
              sx={{ flex: 1, textTransform: "none", fontSize: "0.875rem" }}
              fullWidth
            >
              Proyecto Creado
            </Button>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<PendingActionsIcon />}
              onClick={handleJoinToCreated}
              fullWidth
              sx={{ flex: 1, textTransform: "none", fontSize: "0.875rem" }}
            >
              En Creación
            </Button>
          </Stack>
        </Box>
      </Popover>

      {/* === NUEVO MODAL DE GRUPOS (agregado al final) === */}
      <Dialog
        open={modalStates.modal_groups}
        onClose={handleCloseModals}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { height: "92vh", borderRadius: 3 } }}
      >
        <ModalGroups onClose={handleCloseModals} />
      </Dialog>

      {/* === TUS MODALES ORIGINALES (sin tocar) === */}
      <CustomModal
        open={modalStates.modal_create_project}
        onClose={handleCloseModals}
        widthModal={widthModal ? "85%" : "700px"}
      >
        <ProjectForm
          handleRefreshData={() =>
            getProjects().then((res) => setProjects(res.results))
          }
          handleCloseModal={handleCloseModals}
          project={project}
          handleWidthModel={handleWidthModel}
        />
      </CustomModal>

      <Dialog
        fullScreen
        open={modalStates.modal_detail_project}
        onClose={handleCloseModals}
        TransitionComponent={Transition}
      >
        <ModalDetailProject
          project={project}
          onRefresh={() =>
            getProjects().then((res) => setProjects(res.results))
          }
          onClose={handleCloseModals}
        />
      </Dialog>

      <Dialog
        fullScreen
        open={modalStates.modal_review_tasks}
        onClose={handleCloseModals}
        TransitionComponent={Transition}
      >
        <ModalReviewTasks onClose={handleCloseModals} project={project} />
      </Dialog>
    </Box>
  );
};

export default ProjectsPage;
