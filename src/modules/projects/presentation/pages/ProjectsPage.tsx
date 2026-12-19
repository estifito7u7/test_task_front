import {
  collectionPage,
  readCollectionPage,
  useCollectionLayout,
} from "@/core/ui/hooks/useCollectionLayout";
import "@/core/ui/styles/collection.css";
import { appFormStyles } from "@/core/ui/components/appFormStyles";

import React, { useCallback, useEffect, useState } from "react";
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
  Skeleton,
  MenuItem,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import AddIcon from "@mui/icons-material/Add";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import Diversity3Icon from "@mui/icons-material/Diversity3";
import SearchIcon from "@mui/icons-material/Search";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import { TransitionProps } from "@mui/material/transitions";
import { ProjectModel } from "../../domain/models/ProjectModel";
import projectService from "../../composition/projectService";
import { notify } from "@/core/ui/components/NotifyToast";
import ProjectCard from "../components/cards/ProjectCard";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CustomModal from "@/core/ui/components/Modal";
import ProjectForm from "../components/forms/ProjectForm";
import ModalDetailProject from "../components/modals/ModalDetailProject";
import { isAxiosError } from "axios";
import ProjectReviewDialog from "../components/modals/ProjectReviewDialog";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import ModalGroups from "../components/modals/ModalGroups";
import { useProjectWS } from "@/core/websocket/useProjectWS";
import PageIntro from "@/core/ui/components/PageIntro";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type DueFilter = "all" | "overdue" | "upcoming";

const DUE_FILTER_LABEL: Record<DueFilter, string> = {
  all: "Todas las tareas",
  overdue: "Tareas vencidas",
  upcoming: "Sin tareas vencidas",
};

const DUE_FILTER_ICON: Record<DueFilter, React.ReactNode> = {
  all: <SearchIcon sx={{ fontSize: 18 }} />,
  overdue: <EventBusyOutlinedIcon sx={{ fontSize: 18 }} />,
  upcoming: <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />,
};

const ProjectsPage = () => {
  const theme = useTheme();
  const { resultsRef, columns, rows } = useCollectionLayout();
  const pageSize = 8;
  const requestId = React.useRef(0);
  const compact = useMediaQuery(theme.breakpoints.down("sm"));
  const token = useSelector((state: RootState) => state.auth.access);
  const [projects, setProjects] = useState<ProjectModel[]>([]);
  const [project, setProject] = useState<ProjectModel>({});
  const [search, setSearch] = useState("");
  const [dueFilter, setDueFilter] = useState<DueFilter>("all");
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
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

  const getProjects = useCallback(
    async (pageNumber = 1) => {
      const id = ++requestId.current;
      const window = collectionPage(pageNumber, pageSize);
      try {
        setLoading(true);
        setError(null);
        const response = await projectService.getProjects(
          window.serverPage,
          ITEMS_PER_PAGE,
          search,
          dueFilter === "all" ? undefined : dueFilter,
        );
        const res = readCollectionPage<ProjectModel>(response);
        if (id !== requestId.current) return;
        setProjects(res.results.slice(window.start, window.end));
        setPage(pageNumber);
        setCount(res.count);
        setTotalPages(Math.ceil(res.count / pageSize));
      } catch (error) {
        if (id !== requestId.current) return;
        console.error("Error fetching projects:", error);
        setError("No pudimos cargar tus proyectos. Vuelve a intentarlo.");
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [search, dueFilter, pageSize],
  );

  useEffect(() => {
    getProjects(1);
  }, [getProjects]);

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
    await getProjects(page);
    if (modalStates.modal_detail_project && project.id) {
      try {
        setProject(await projectService.getProject(project.id));
      } catch {
        // Keep the current project details available if refresh fails.
      }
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

  const handleJoinToCreated = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      notify.error("Ingresa un código válido");
      return;
    }
    try {
      setJoining(true);
      const result = await projectService.postInviteCode({ code });
      if (result.action === "join_instead") {
        await projectService.postJoinCode({ code });
        notify.success("Te has unido al proyecto exitosamente");
      } else {
        notify.success(
          "Te agregaste a la lista de participantes. Aparecerás en el formulario mientras se crea el proyecto.",
        );
      }
      setJoinCode("");
      handlePopoverClose();
      await handleRefreshData();
    } catch (error: unknown) {
      notify.error(
        (isAxiosError(error) && error.response?.data?.detail) ||
          "Error al unirse al proyecto",
      );
    } finally {
      setJoining(false);
    }
  };

  const handleJoinToPending = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      notify.error("Ingresa un código válido");
      return;
    }
    try {
      setJoining(true);
      await projectService.postJoinCode({ code });
      notify.success("Código válido, usuarios invitados cargados");
      setJoinCode("");
      handlePopoverClose();
      await handleRefreshData();
    } catch (error: unknown) {
      notify.error(
        (isAxiosError(error) && error.response?.data?.detail) ||
          "Error al validar el código",
      );
    } finally {
      setJoining(false);
    }
  };

  const handleOpenGroupsModal = () => {
    setModalStates((prev) => ({ ...prev, modal_groups: true }));
  };

  useProjectWS({
    projectId: project.id ?? null,
    token,
    onRefresh: handleRefreshData,
  });

  return (
    <Box
      className="collection-page"
      style={
        {
          "--collection-columns": columns,
          "--collection-rows": rows,
        } as React.CSSProperties
      }
      sx={{
        "& *": { boxSizing: "border-box" },
        "& .collection-results": { overflowY: "auto" },
        "& .collection-grid":
          columns * rows < pageSize
            ? {
                height: "auto",
                minHeight: "100%",
                gridTemplateRows: "none",
                gridAutoRows: "minmax(280px, auto)",
              }
            : {},
      }}
    >
      <PageIntro
        className="collection-heading"
        eyebrow="Tu espacio de colaboración"
        title="Proyectos"
        description="Cada proyecto, un paso más cerca del resultado."
      />
      <Paper
        className="collection-toolbar"
        elevation={0}
        sx={{
          borderRadius: 3,
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 1,
          flexWrap: "wrap",
          gap: 1,
          border: "1px solid",
          borderColor: "divider",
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
            borderRadius: 2,
            backgroundColor: (theme) => theme.palette.background.default,
            width: { xs: "100%", sm: 250 },
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              fontSize: 13,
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
        <Box
          gap={1}
          display="flex"
          sx={{
            flexWrap: "wrap",
            "& .MuiButton-root": {
              borderRadius: 2,
              px: 2,
              py: 1,
              boxShadow: "none",
              fontSize: 12,
            },
          }}
        >
          {/* BOTÓN GRUPOS AHORA ABRE MODAL */}
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            sx={{ borderColor: "divider", color: "text.secondary" }}
            startIcon={<Diversity3Icon />}
            onClick={handleOpenGroupsModal}
          >
            Grupos
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            sx={{ borderColor: "divider", color: "text.secondary" }}
            startIcon={<GroupAddIcon />}
            onClick={handlePopoverOpen}
          >
            Unirse a un proyecto
          </Button>
          {/* FILTRO DE TAREAS VENCIDAS / NO VENCIDAS */}
          <TextField
            select
            size="small"
            value={dueFilter}
            onChange={(event) => setDueFilter(event.target.value as DueFilter)}
            SelectProps={{
              "aria-label": "Filtrar proyectos por tareas vencidas",
              startAdornment: (
                <InputAdornment position="start">
                  <Box
                    sx={{
                      display: "flex",
                      color: "text.secondary",
                      "& svg": { fontSize: 18 },
                    }}
                  >
                    {DUE_FILTER_ICON[dueFilter]}
                  </Box>
                </InputAdornment>
              ),
            }}
            sx={{
              borderRadius: 2,
              fontSize: 12,
              width: { xs: "100%", sm: 190 },
              color: "text.secondary",
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                fontSize: 12,
                height: 34,
                "& fieldset": { borderColor: "divider" },
                "&:hover fieldset": { borderColor: "primary.main" },
                "&.Mui-focused fieldset": { borderColor: "primary.main" },
              },
              "& .MuiSelect-select": { py: 0, pl: 1, pr: "26px !important" },
              "& .MuiSelect-icon": {
                fontSize: 18,
                right: 4,
                color: "text.secondary",
              },
              "& .MuiInputBase-input": { color: "text.secondary" },
            }}
          >
            <MenuItem value="all">Todas las tareas</MenuItem>
            <MenuItem value="overdue">Tareas vencidas</MenuItem>
            <MenuItem value="upcoming">Sin tareas vencidas</MenuItem>
          </TextField>
          <Button
            size="small"
            color="primary"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateProject}
            sx={{ whiteSpace: "nowrap" }}
          >
            Crear Proyecto
          </Button>
        </Box>
      </Paper>

      <Box className="collection-results" ref={resultsRef}>
        {/* === TU GRID DE PROYECTOS (sin cambios) === */}
        <Grid className="collection-grid" container>
          {loading ? (
            Array.from({ length: pageSize }, (_, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                <Skeleton
                  variant="rounded"
                  height={360}
                  sx={{ borderRadius: 3 }}
                />
              </Grid>
            ))
          ) : error ? (
            <Grid className="collection-empty" item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {error}
                </Typography>
                <Button
                  size="small"
                  onClick={() => void getProjects(page)}
                  sx={{ mt: 1 }}
                >
                  Reintentar
                </Button>
              </Paper>
            </Grid>
          ) : projects.length > 0 ? (
            projects.slice(0, pageSize).map((project) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={project.id}>
                <ProjectCard
                  project={project}
                  handleDelete={async (p) => {
                    await projectService.deleteProject(p.id!);
                    await getProjects(
                      Math.max(
                        1,
                        Math.min(page, Math.ceil((count - 1) / pageSize)),
                      ),
                    );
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
            <Grid className="collection-empty" item xs={12}>
              <Box
                sx={{
                  py: 7,
                  px: 2,
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 3,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1.5,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02),
                }}
              >
                <WorkspacesOutlinedIcon
                  sx={{ fontSize: 40, color: "primary.main", opacity: 0.65 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {dueFilter !== "all"
                    ? `No hay proyectos con ${DUE_FILTER_LABEL[dueFilter].toLowerCase()}`
                    : "No se encontraron proyectos"}
                </Typography>
                {!search && dueFilter === "all" && (
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleCreateProject}
                  >
                    Crear mi primer proyecto
                  </Button>
                )}
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* === PAGINACIÓN (sin cambios) === */}
      {count > pageSize && (
        <Box
          className="collection-pagination"
          sx={{
            position: "relative",
            mt: 0,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              borderRadius: 3,
              p: 1,
              display: "flex",
              justifyContent: "center",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Pagination
              count={Math.max(1, totalPages)}
              page={page}
              onChange={(_e, value) => getProjects(value)}
              color="primary"
              variant="outlined"
              shape="rounded"
              siblingCount={compact ? 0 : 1}
              boundaryCount={1}
              size={compact ? "small" : "medium"}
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
        <Box
          p={3}
          sx={(theme) => ({
            ...appFormStyles(theme),
            width: 320,
            maxWidth: "calc(100vw - 32px)",
          })}
        >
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
            inputProps={{
              maxLength: 10,
              autoCapitalize: "characters",
              spellCheck: false,
            }}
          />
          <Divider sx={{ my: 2 }} />
          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
            gutterBottom
          >
            Selecciona el tipo de proyecto al que deseas unirte:
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mt={2}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<CheckCircleOutlineIcon />}
              onClick={handleJoinToPending}
              disabled={!joinCode.trim() || joining}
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
              disabled={!joinCode.trim() || joining}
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
          handleRefreshData={handleRefreshData}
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
          onRefresh={handleRefreshData}
          onClose={handleCloseModals}
        />
      </Dialog>

      <ProjectReviewDialog
        open={modalStates.modal_review_tasks}
        onClose={handleCloseModals}
        project={project}
      />
    </Box>
  );
};

export default ProjectsPage;
