import { useState } from "react";
import { alpha } from "@mui/material/styles";
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Popover,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Close,
  FilterAltOutlined,
  RestartAlt,
  Search,
} from "@mui/icons-material";
import type { TaskFiltersModel } from "../../../domain/models/TaskFiltersModel";
import { emptyTaskFilters } from "../../../domain/models/TaskFiltersModel";
import { taskPriorityLabels, taskStatusLabels } from "../../utils/taskFilters";

interface Props {
  filters: TaskFiltersModel;
  projects: { id: number; name: string }[];
  onChange: (filters: TaskFiltersModel) => void;
}

export default function TaskFilters({ filters, projects, onChange }: Props) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [draft, setDraft] = useState(filters);
  const activeCount = Object.entries(filters).filter(
    ([key, value]) => key !== "ordering" && Boolean(value),
  ).length;
  const draftCount = Object.entries(draft).filter(
    ([key, value]) => key !== "ordering" && Boolean(value),
  ).length;
  const update = <K extends keyof TaskFiltersModel>(
    key: K,
    value: TaskFiltersModel[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));
  const close = () => setAnchorEl(null);
  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onChange({ ...draft, search: draft.search.trim() });
    close();
  };
  const clear = () => setDraft(emptyTaskFilters());

  return (
    <>
      <Button
        variant={activeCount ? "contained" : "outlined"}
        color="primary"
        startIcon={
          <Badge color="error" variant="dot" invisible={!activeCount}>
            <FilterAltOutlined />
          </Badge>
        }
        onClick={(event) => {
          setDraft(filters);
          setAnchorEl(event.currentTarget);
        }}
        sx={{
          alignSelf: "flex-start",
          borderRadius: 2.5,
          px: 2,
          py: 1,
          textTransform: "none",
          boxShadow: activeCount ? 1 : "none",
        }}
      >
        Filtrar tareas{activeCount ? ` · ${activeCount}` : ""}
      </Button>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 380,
              maxWidth: "calc(100vw - 24px)",
              maxHeight: "calc(100dvh - 32px)",
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "0 16px 56px rgba(0,0,0,.16)",
              overflow: "hidden",
            },
          },
        }}
      >
        <Box
          component="form"
          role="dialog"
          aria-labelledby="tasks-filter-title"
          onSubmit={apply}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{
              p: 2,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.07),
            }}
          >
            <Box
              sx={{
                p: 1,
                display: "flex",
                borderRadius: 2,
                color: "primary.main",
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
              }}
            >
              <FilterAltOutlined />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography id="tasks-filter-title" fontWeight={700}>
                Filtrar mis tareas
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Combina los criterios que quieras
              </Typography>
            </Box>
            <IconButton
              aria-label="Cerrar filtros"
              onClick={close}
              size="small"
            >
              <Close fontSize="small" />
            </IconButton>
          </Stack>
          <Divider />
          <Stack
            spacing={2}
            sx={{
              p: 2,
              overflowY: "auto",
              maxHeight: "min(60vh, 520px)",
              "& .MuiOutlinedInput-root": { borderRadius: 2 },
            }}
          >
            <TextField
              autoFocus
              size="small"
              fullWidth
              label="Buscar"
              placeholder="Nombre o descripción"
              value={draft.search}
              onChange={(event) => update("search", event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              fullWidth
              label="Estado"
              value={draft.status}
              onChange={(event) => update("status", event.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {Object.entries(taskStatusLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              fullWidth
              label="Prioridad"
              value={draft.priority}
              onChange={(event) => update("priority", event.target.value)}
            >
              <MenuItem value="">Todas</MenuItem>
              {Object.entries(taskPriorityLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              fullWidth
              label="Proyecto"
              value={draft.project}
              onChange={(event) => update("project", event.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {projects.map((project) => (
                <MenuItem key={project.id} value={String(project.id)}>
                  {project.name}
                </MenuItem>
              ))}
            </TextField>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1.25,
              }}
            >
              <TextField
                select
                size="small"
                fullWidth
                label="Entrega"
                value={draft.due}
                onChange={(event) => update("due", event.target.value)}
              >
                <MenuItem value="">Cualquier fecha</MenuItem>
                <MenuItem value="overdue">Vencidas</MenuItem>
                <MenuItem value="today">Vencen hoy</MenuItem>
                <MenuItem value="week">Próximos 7 días</MenuItem>
              </TextField>
              <TextField
                select
                size="small"
                fullWidth
                label="Orden"
                value={draft.ordering}
                onChange={(event) => update("ordering", event.target.value)}
              >
                <MenuItem value="due">Fecha entrega</MenuItem>
                <MenuItem value="priority">Prioridad</MenuItem>
                <MenuItem value="newest">Más recientes</MenuItem>
                <MenuItem value="name">Nombre</MenuItem>
              </TextField>
            </Box>
          </Stack>
          <Divider />
          <Stack
            direction="row"
            justifyContent="space-between"
            gap={1}
            sx={{ p: 1.75 }}
          >
            <Button
              startIcon={<RestartAlt />}
              disabled={!draftCount}
              onClick={clear}
              color="inherit"
            >
              Limpiar
            </Button>
            <Button
              variant="contained"
              type="submit"
              sx={{ px: 2.5, boxShadow: "none" }}
            >
              Aplicar filtros
            </Button>
          </Stack>
        </Box>
      </Popover>
    </>
  );
}
