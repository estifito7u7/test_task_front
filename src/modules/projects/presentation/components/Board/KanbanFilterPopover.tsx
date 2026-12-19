import { useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Popover,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Close,
  FilterAltOutlined,
  RestartAlt,
  Search,
} from "@mui/icons-material";
import type { TaskModel } from "../../../domain/models/TaskModel";
import type { TagModel } from "../../../domain/models/TagModel";
import {
  activeFilterKeys,
  assignmentLabels,
  dueLabels,
  emptyKanbanFilters,
  KanbanFilters,
  matchesKanbanFilters,
  priorityOptions,
  statusOptions,
} from "../../utils/kanbanFilters";

interface Props {
  anchorEl: HTMLElement;
  filters: KanbanFilters;
  tasks: TaskModel[];
  tags: TagModel[];
  userId?: number;
  now: number;
  onClose: () => void;
  onApply: (filters: KanbanFilters) => void;
}

export default function KanbanFilterPopover({
  anchorEl,
  filters,
  tasks,
  tags,
  userId,
  now,
  onClose,
  onApply,
}: Props) {
  const [draft, setDraft] = useState(filters);
  const count = tasks.filter((task) =>
    matchesKanbanFilters(task, draft, userId, new Date(now)),
  ).length;
  const change = <K extends keyof KanbanFilters>(
    key: K,
    value: KanbanFilters[K],
  ) => setDraft((previous) => ({ ...previous, [key]: value }));
  const toggle = (key: "priorities" | "statuses", value: string) =>
    change(
      key,
      draft[key].includes(value)
        ? draft[key].filter((item) => item !== value)
        : [...draft[key], value],
    );

  return (
    <Popover
      id="kanban-filter-popover"
      open
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      slotProps={{
        paper: {
          sx: {
            mt: 1,
            width: 420,
            maxWidth: "calc(100vw - 24px)",
            maxHeight: "calc(100dvh - 32px)",
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 16px 56px rgba(0,0,0,.16)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          },
        },
      }}
    >
      <Box
        component="form"
        role="dialog"
        aria-labelledby="kanban-filter-title"
        onSubmit={(event) => {
          event.preventDefault();
          onApply({ ...draft, search: draft.search.trim() });
        }}
        sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          sx={{
            p: 2,
            flexShrink: 0,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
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
            <Typography id="kanban-filter-title" fontWeight={700}>
              Filtrar tablero
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Encuentra lo que necesita tu atención
            </Typography>
          </Box>
          <IconButton
            aria-label="Cerrar filtros"
            onClick={onClose}
            size="small"
          >
            <Close fontSize="small" />
          </IconButton>
        </Stack>
        <Divider />
        <Stack
          spacing={2.5}
          sx={{
            p: 2,
            overflowY: "auto",
            minHeight: 0,
            "& .MuiOutlinedInput-root": { borderRadius: 2 },
          }}
        >
          <TextField
            autoFocus
            size="small"
            fullWidth
            label="Buscar tareas"
            placeholder="Nombre, descripción o número"
            value={draft.search}
            onChange={(event) => change("search", event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Box role="group" aria-labelledby="filter-priority-label">
            <Typography
              id="filter-priority-label"
              variant="body2"
              fontWeight={650}
              mb={1}
            >
              Prioridad
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {priorityOptions.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  clickable
                  aria-pressed={draft.priorities.includes(option.value)}
                  variant={
                    draft.priorities.includes(option.value)
                      ? "filled"
                      : "outlined"
                  }
                  color={
                    draft.priorities.includes(option.value)
                      ? "primary"
                      : "default"
                  }
                  onClick={() => toggle("priorities", option.value)}
                  sx={{ minWidth: 80 }}
                />
              ))}
            </Stack>
          </Box>
          <Box role="group" aria-labelledby="filter-status-label">
            <Typography
              id="filter-status-label"
              variant="body2"
              fontWeight={650}
              mb={1}
            >
              Estado
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {statusOptions.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  clickable
                  aria-pressed={draft.statuses.includes(option.value)}
                  variant={
                    draft.statuses.includes(option.value)
                      ? "filled"
                      : "outlined"
                  }
                  color={
                    draft.statuses.includes(option.value)
                      ? "primary"
                      : "default"
                  }
                  onClick={() => toggle("statuses", option.value)}
                />
              ))}
            </Stack>
          </Box>
          <Autocomplete
            multiple
            disableCloseOnSelect
            size="small"
            options={tags.filter((tag) => tag.id != null)}
            value={tags.filter(
              (tag) => tag.id != null && draft.tagIds.includes(tag.id),
            )}
            getOptionLabel={(tag) => tag.name ?? `Etiqueta ${tag.id}`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            onChange={(_event, selected) =>
              change(
                "tagIds",
                selected.map((tag) => tag.id!),
              )
            }
            noOptionsText="No hay etiquetas disponibles"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Etiquetas"
                placeholder={draft.tagIds.length ? "" : "Seleccionar etiquetas"}
                helperText="Coincide con cualquiera de las seleccionadas"
              />
            )}
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              select
              size="small"
              label="Asignación"
              value={draft.assignment}
              onChange={(event) =>
                change(
                  "assignment",
                  event.target.value as KanbanFilters["assignment"],
                )
              }
            >
              {Object.entries(assignmentLabels).map(([value, label]) => (
                <MenuItem
                  key={value}
                  value={value}
                  disabled={value === "mine" && userId == null}
                >
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Vencimiento"
              value={draft.due}
              onChange={(event) =>
                change("due", event.target.value as KanbanFilters["due"])
              }
            >
              {Object.entries(dueLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Los filtros se combinan. Vencidas, hoy y próximos días excluyen
            tareas completadas.
          </Typography>
        </Stack>
        <Divider />
        <Box sx={{ p: 2, flexShrink: 0, bgcolor: "background.paper" }}>
          <Typography
            variant="body2"
            role="status"
            aria-live="polite"
            sx={{ mb: 1.5, color: count ? "text.secondary" : "warning.main" }}
          >
            <Box component="strong" sx={{ color: "text.primary" }}>
              {count}
            </Box>{" "}
            de {tasks.length} tareas coinciden
            {count === 0 ? ". Prueba con menos filtros." : ""}
          </Typography>
          <Stack direction="row" justifyContent="space-between" gap={1}>
            <Button
              startIcon={<RestartAlt />}
              disabled={!activeFilterKeys(draft).length}
              onClick={() => setDraft(emptyKanbanFilters())}
              color="inherit"
            >
              Limpiar
            </Button>
            <Button
              variant="contained"
              type="submit"
              sx={{ boxShadow: "none" }}
            >
              Aplicar filtros
            </Button>
          </Stack>
        </Box>
      </Box>
    </Popover>
  );
}
