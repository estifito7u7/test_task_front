import React, { useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import CardComponent from "./Card";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Popover,
  MenuItem,
  TextField,
  Alert,
  Divider,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/main/store/store";
import { updateColumns } from "../../slices/projectSlice";
import columnService from "@/modules/projects/composition/columnService";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { notify } from "@/core/ui/components/NotifyToast";

interface ColumnProps {
  columns: ColumnModel[];
  column: ColumnModel;
  visibleTasks?: TaskModel[];
  index: number;
  now: number;
  tags: TagModel[];
  isDropDisabled: boolean;
  handleDeleteColumn: (column: ColumnModel) => void;
  handleOpenModalDetailTask: (task: TaskModel) => void;
}

const getStatusColor = (columnIndex: number, totalColumns: number): string => {
  if (totalColumns === 1) return "green"; // Si hay solo una → es Completed
  if (columnIndex === 0) return "red"; // Primera → Created
  if (columnIndex === totalColumns - 1) return "green"; // Última → Completed
  return "orange"; // Intermedias → In_Progress
};

const Column: React.FC<ColumnProps> = ({
  columns,
  column,
  visibleTasks,
  index,
  now,
  tags,
  isDropDisabled,
  handleDeleteColumn,
  handleOpenModalDetailTask,
}) => {
  const project = useSelector((state: RootState) => state.project);
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [columnName, setColumnName] = useState(column.name);

  const isLastColumn =
    String(column.id) === String(columns[columns.length - 1].id);
  const hasTasks = Array.isArray(column.tasks) && column.tasks.length > 0;
  const isDeleteDisabled = isLastColumn && hasTasks;
  const isAssigned = project.in_charge?.id === user!.id;

  const openMenu = (e: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(e.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  const totalColumns = columns.length;

  const statusColor = getStatusColor(index, totalColumns);

  const startEditing = () => {
    setIsEditing(true);
    closeMenu();
  };

  const confirmEdit = async () => {
    const name = columnName?.trim();
    if (!name) {
      notify.error("Escribe un nombre para la columna.");
      return;
    }
    if (
      columns.some(
        (item) =>
          item.id !== column.id &&
          item.name?.trim().toLocaleLowerCase() === name.toLocaleLowerCase(),
      )
    ) {
      notify.error("Ya existe una columna con ese nombre.");
      return;
    }
    try {
      await columnService.putColumn({ ...column, name });
      dispatch(
        updateColumns(
          columns.map((item) =>
            item.id === column.id ? { ...item, name } : item,
          ),
        ),
      );
      setIsEditing(false);
    } catch {
      notify.error("No se pudo cambiar el nombre de la columna.");
    }
  };

  const deleteThis = () => {
    handleDeleteColumn(column);
    closeMenu();
  };

  return (
    <Paper
      elevation={3}
      sx={{
        boxShadow: "rgba(0, 0, 0, 0.09) 0px 3px 12px",
        flex: 1,
        minWidth: 200,
        minHeight: 0,
        boxSizing: "border-box",
        overflow: "hidden",
        padding: { xs: 1, sm: 2 },
        gap: 1,
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        position: "relative",
        opacity: isDropDisabled ? 0.4 : 1,
        transition: "all 0.2s ease",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        {isEditing ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              width: "100%",
            }}
          >
            <TextField
              fullWidth
              size="small"
              value={columnName}
              onChange={(e) => setColumnName(e.target.value)}
              autoFocus
              variant="outlined"
              sx={{ backgroundColor: "background.default", borderRadius: 1 }}
            />
            <IconButton color="success" onClick={confirmEdit} sx={{ p: 1 }}>
              <CheckIcon />
            </IconButton>
          </Box>
        ) : (
          <>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6">{column.name}</Typography>
              {visibleTasks && (
                <Typography variant="caption" color="text.secondary">
                  {visibleTasks.length} de {column.tasks?.length ?? 0} tareas
                </Typography>
              )}
            </Box>
            {isAssigned && (
              <Box display={"flex"} alignItems={"center"}>
                <IconButton onClick={openMenu}>
                  <MoreVertIcon />
                </IconButton>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: statusColor,
                    boxShadow: `0 0 8px ${statusColor}60`,
                    transition: "all 0.2s ease",
                  }}
                />
              </Box>
            )}
          </>
        )}
      </Box>

      <Divider sx={{ borderBottomWidth: 2 }} />

      {/* Droppable */}
      <Droppable
        droppableId={column.id!.toString()}
        isDropDisabled={isDropDisabled}
      >
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="column-droppable" // ← CLASE OBLIGATORIA para detectar columna con scroll
            onWheel={(e: React.WheelEvent<HTMLDivElement>) => {
              const el = e.currentTarget;

              // Solo nos interesa el scroll vertical de la rueda
              if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // rueda lateral → lo dejamos pasar

              // Si ya estamos en el límite → permitimos que suba al padre (board)
              const isAtTop = el.scrollTop <= 0;
              const isAtBottom =
                el.scrollHeight - el.scrollTop - el.clientHeight <= 1;

              if ((e.deltaY > 0 && isAtBottom) || (e.deltaY < 0 && isAtTop)) {
                return; // ← propagar al board
              }

              // Consumimos el evento → solo scroll vertical en columna
              e.stopPropagation();
              // e.preventDefault();   ← descomenta si sigues teniendo problemas en macOS/trackpad
            }}
            sx={{
              flexGrow: 1,
              minHeight: 0,
              overflowY: "auto",
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              "&::-webkit-scrollbar": {
                width: "0px",
                background: "transparent",
              },
              "&:hover": {
                "&::-webkit-scrollbar": {
                  width: "6px",
                },
              },
              "&::-webkit-scrollbar-thumb": {
                background: "rgba(100, 100, 100, 0.4)",
                borderRadius: "4px",
                "&:hover": {
                  background: "rgba(100, 100, 100, 0.7)",
                },
              },
              "&::-webkit-scrollbar-track": {
                background: "transparent",
              },
              display: "flex",
              flexDirection: "column",
              opacity: snapshot.isDraggingOver ? 0.7 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            {visibleTasks?.length === 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  textAlign: "center",
                  p: 2,
                  my: 1,
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 2,
                }}
              >
                Sin coincidencias en esta columna
              </Typography>
            )}
            {(visibleTasks ?? column.tasks)?.map((task, idx) => (
              <CardComponent
                key={task.id}
                index={idx}
                now={now}
                item={task}
                progressPct={
                  task.status === "Completed"
                    ? 100
                    : columns.length <= 1
                      ? 0
                      : Math.round((index / (columns.length - 1)) * 100)
                }
                handleOpenModalDetailTask={handleOpenModalDetailTask}
                tags={tags}
              />
            ))}
            {provided.placeholder}
          </Box>
        )}
      </Droppable>

      {/* Menu Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MenuItem onClick={startEditing}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Editar
        </MenuItem>
        <MenuItem onClick={deleteThis} disabled={isDeleteDisabled}>
          <DeleteIcon fontSize="small" color="error" sx={{ mr: 1 }} /> Eliminar
        </MenuItem>

        {isDeleteDisabled && (
          <Alert severity="info" sx={{ mt: 2 }}>
            No puedes eliminar la última columna si tienes tareas
          </Alert>
        )}
      </Popover>
    </Paper>
  );
};

export default Column;
