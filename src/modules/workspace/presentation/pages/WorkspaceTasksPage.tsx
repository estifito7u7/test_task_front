import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Pagination,
  Stack,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import type { TaskModel } from "../../domain/models/TaskModel";
import type { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import {
  emptyTaskFilters,
  TaskFiltersModel,
} from "../../domain/models/TaskFiltersModel";
import { useTasks } from "../hooks/useTasks";
import { filterTasks } from "../utils/taskFilters";
import TaskFilters from "../components/filters/TaskFilters";
import TasksList from "../components/lists/TasksList";
import ModalDetailTask from "../components/modals/ModalDetailTask";
import projectService from "@/modules/projects/composition/projectService";
import PageIntro from "@/core/ui/components/PageIntro";
import WorkspaceTaskMetrics from "../components/cards/WorkspaceTaskMetrics";

const ITEMS_PER_PAGE = 8;

export default function WorkspaceTasksPage() {
  const query = useMemo(() => ({ ...emptyTaskFilters(), page: 1 }), []);
  const { data, loading, error, refresh } = useTasks(query);
  const tasks = useMemo(() => data?.results ?? [], [data?.results]);
  const [filters, setFilters] = useState(emptyTaskFilters);
  const [page, setPage] = useState(1);
  const [selectedTask, setSelectedTask] = useState<TaskModel | null>(null);
  const [progressByTask, setProgressByTask] = useState<Record<number, number>>(
    {},
  );
  useEffect(() => {
    let cancelled = false;
    const projectIds = [
      ...new Set(
        tasks
          .map((task) => task.project)
          .filter((id): id is number => Number.isFinite(id)),
      ),
    ];
    if (!projectIds.length) {
      setProgressByTask({});
      return () => {
        cancelled = true;
      };
    }

    Promise.all(
      projectIds.map(async (projectId) => {
        try {
          const project = await projectService.getProject(projectId);
          return [projectId, project.columns ?? []] as const;
        } catch {
          return [projectId, [] as ColumnModel[]] as const;
        }
      }),
    ).then((results) => {
      if (cancelled) return;
      const columnsByProject = new Map(results);
      setProgressByTask(
        Object.fromEntries(
          tasks.map((task) => {
            const columns = columnsByProject.get(task.project) ?? [];
            const columnIndex = columns.findIndex(
              (column) => String(column.id) === String(task.column),
            );
            const progress =
              task.status === "Completed"
                ? 100
                : columns.length > 1 && columnIndex >= 0
                  ? Math.round((columnIndex / (columns.length - 1)) * 100)
                  : task.status === "In_Progress"
                    ? 50
                    : 0;
            return [task.id, progress];
          }),
        ),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [tasks]);
  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters],
  );
  const projects = useMemo(
    () =>
      data?.projects?.length
        ? data.projects
        : [
            ...new Map(
              tasks.map((task) => [
                task.project,
                { id: task.project, name: task.projectName },
              ]),
            ).values(),
          ],
    [data?.projects, tasks],
  );
  const pageCount = Math.max(
    1,
    Math.ceil(filteredTasks.length / ITEMS_PER_PAGE),
  );
  const currentPage = Math.min(page, pageCount);
  const changeFilters = (next: TaskFiltersModel) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <Stack spacing={{ xs: 2.5, md: 3 }} sx={{ minWidth: 0, pb: 3 }}>
      <PageIntro
        eyebrow="Espacio de trabajo"
        title="Mis tareas"
        description="Tus tareas asignadas, reunidas desde todos tus proyectos activos."
      />
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          disabled={loading}
          onClick={() => {
            setSelectedTask(null);
            refresh();
          }}
        >
          Actualizar
        </Button>
      </Box>
      <WorkspaceTaskMetrics tasks={tasks} summary={data?.summary} />
      <TaskFilters
        filters={filters}
        projects={projects}
        onChange={changeFilters}
      />
      {loading ? (
        <Box role="status" sx={{ textAlign: "center", py: 6 }}>
          <CircularProgress aria-label="Cargando tareas" />
          <Typography sx={{ mt: 2 }}>Cargando tus tareas…</Typography>
        </Box>
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={refresh}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" role="status">
            Mostrando {filteredTasks.length} de {data?.count ?? tasks.length}{" "}
            tareas
          </Typography>
          <TasksList
            tasks={filteredTasks.slice(
              (currentPage - 1) * ITEMS_PER_PAGE,
              currentPage * ITEMS_PER_PAGE,
            )}
            view="grid"
            progressByTask={progressByTask}
            filtered={Object.values(filters).some((value) => value.trim())}
            onClear={() => changeFilters(emptyTaskFilters())}
            onOpen={setSelectedTask}
          />
          {filteredTasks.length >= ITEMS_PER_PAGE && (
            <Pagination
              count={pageCount}
              page={currentPage}
              onChange={(_, value) => setPage(value)}
              sx={{ alignSelf: "center" }}
            />
          )}
        </>
      )}
      <ModalDetailTask
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </Stack>
  );
}
