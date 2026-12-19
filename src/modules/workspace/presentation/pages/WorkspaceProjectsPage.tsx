import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  InputAdornment,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import { routes } from "@/main/router/constants/routes";
import PageIntro from "@/core/ui/components/PageIntro";
import workspaceProjectsService from "../../composition/workspaceProjectsService";
import type {
  ProjectAttentionFilter,
  ProjectOverviewModel,
} from "../../domain/models/ProjectOverviewModel";
import ProjectFocusDetailsDialog from "../components/ProjectFocusDetailsDialog";
import WorkspaceProjectCard from "../components/cards/WorkspaceProjectCard";
import ProjectReviewDialog from "@/modules/projects/presentation/components/modals/ProjectReviewDialog";

const PAGE_SIZE = 8;
const filters: { value: ProjectAttentionFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "overdue", label: "Atrasados" },
  { value: "upcoming", label: "Próximos" },
];

export default function WorkspaceProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectOverviewModel[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProjectAttentionFilter>("all");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [reviewProjectId, setReviewProjectId] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const load = useCallback(
    async (
      pageNumber: number,
      query: string,
      attention: ProjectAttentionFilter,
      signal: AbortSignal,
    ) => {
      setLoading(true);
      setError("");
      try {
        const result = await workspaceProjectsService.getProjects(
          { page: pageNumber, search: query, attention },
          signal,
        );
        if (signal.aborted) return;
        setProjects(result.results ?? []);
        setCount(result.count ?? 0);
      } catch (err) {
        if (signal.aborted) return;
        console.error("Error al cargar proyectos a cargo:", err);
        setError("No se pudieron cargar tus proyectos. Vuelve a intentarlo.");
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => void load(page, search, filter, controller.signal),
      search ? 250 : 0,
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load, page, search, filter, reload]);

  const setSearchAndReset = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const setFilterAndReset = (value: ProjectAttentionFilter) => {
    setFilter(value);
    setPage(1);
  };

  return (
    <Stack spacing={{ xs: 2.5, md: 3 }} sx={{ minWidth: 0, pb: 3 }}>
      <PageIntro
        eyebrow="Espacio de trabajo / Supervisión"
        title="Proyectos a mi cargo"
        description="Una vista de tus proyectos activos, sus entregas y lo que necesita seguimiento."
      />

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.75, md: 2 },
          borderRadius: 3,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              minWidth: 72,
              pr: 2,
              borderRight: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="h5" fontWeight={750} sx={{ lineHeight: 1.1 }}>
              {loading ? "—" : count}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {count === 1 ? "proyecto" : "proyectos"}
            </Typography>
          </Box>
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              Seguimiento de tu cartera
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Primero aparecen los proyectos que necesitan atención.
            </Typography>
          </Box>
        </Stack>
        <TextField
          value={search}
          onChange={(event) => setSearchAndReset(event.target.value)}
          placeholder="Buscar por nombre o descripción"
          aria-label="Buscar proyectos a mi cargo"
          size="small"
          sx={{ width: { xs: "100%", md: 330 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Stack
        direction="row"
        spacing={1}
        sx={{ overflowX: "auto", pb: 0.5 }}
        aria-label="Filtrar proyectos"
      >
        {filters.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            clickable
            color={filter === item.value ? "primary" : "default"}
            variant={filter === item.value ? "filled" : "outlined"}
            onClick={() => setFilterAndReset(item.value)}
          />
        ))}
      </Stack>

      {error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setReload((value) => value + 1)}
            >
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : loading ? (
        <Stack spacing={1.5} role="status" aria-label="Cargando proyectos">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={164} />
          ))}
        </Stack>
      ) : projects.length ? (
        <Stack spacing={1.25}>
          <Box
            sx={{
              px: 1,
              display: { xs: "none", md: "grid" },
              gridTemplateColumns: "minmax(0, 1fr) 180px 196px",
              columnGap: 2.5,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
            >
              PROYECTO Y SEGUIMIENTO
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
            >
              AVANCE
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ pl: 2.5 }}
            >
              ACCIONES
            </Typography>
          </Box>
          {projects.map((project) => (
            <WorkspaceProjectCard
              key={project.id}
              project={project}
              onDetails={(selected) =>
                setSelectedProject({ id: selected.id, name: selected.name })
              }
              onOpen={(id) => navigate(`${routes.PROJECTS_BOARD.path}/${id}/`)}
              onReview={setReviewProjectId}
            />
          ))}
          {count > PAGE_SIZE && (
            <Pagination
              count={Math.ceil(count / PAGE_SIZE)}
              page={page}
              onChange={(_, value) => setPage(value)}
              sx={{ alignSelf: "center", pt: 1 }}
            />
          )}
        </Stack>
      ) : (
        <Paper
          variant="outlined"
          sx={{ p: { xs: 3, md: 5 }, textAlign: "center", borderRadius: 3 }}
        >
          <FolderOpenOutlinedIcon
            color="disabled"
            sx={{ fontSize: 40, mb: 1 }}
          />
          <Typography fontWeight={700}>
            No hay proyectos para mostrar
          </Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
            {search || filter !== "all"
              ? "Prueba con otra búsqueda o filtro."
              : "Cuando tengas proyectos activos a tu cargo, aparecerán aquí."}
          </Typography>
        </Paper>
      )}
      <ProjectFocusDetailsDialog
        projectId={selectedProject?.id ?? null}
        projectName={selectedProject?.name ?? ""}
        onClose={() => setSelectedProject(null)}
        onOpenProject={(id) => {
          setSelectedProject(null);
          navigate(`${routes.PROJECTS_BOARD.path}/${id}/`);
        }}
      />
      <ProjectReviewDialog
        open={reviewProjectId !== null}
        projectId={reviewProjectId}
        onClose={() => setReviewProjectId(null)}
      />
    </Stack>
  );
}
