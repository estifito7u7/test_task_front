/* eslint-disable @typescript-eslint/no-unused-vars */
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { alpha } from "@mui/material/styles";
import "./task-detail.css";
import "dayjs/locale/es";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import { useCallback, useEffect, useState } from "react";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import Popover from "@mui/material/Popover";
import Grid from "@mui/material/Grid";
import PersonIcon from "@mui/icons-material/Person";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MoveDownIcon from "@mui/icons-material/MoveDown";
import ClearIcon from "@mui/icons-material/Clear";
import ScrollBox from "@/core/ui/components/ScrollBox";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import evidenceService from "@/modules/projects/composition/evidenceService";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import CustomModal from "@/core/ui/components/Modal";
import EvidenceForm from "../forms/EvidenceForm";
import { notify } from "@/core/ui/components/NotifyToast";
import ModalViewFiles from "./ModalViewFiles";
import React from "react";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import { TransitionProps } from "@mui/material/transitions/transition";
import {
  Slide,
  Dialog,
  Chip,
  Stack,
  Divider,
  useTheme,
  MenuItem,
} from "@mui/material";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import { formatDateCR } from "@/core/utils/dateTime";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import tasksService from "@/modules/projects/composition/tasksService";
import EvidenceCard from "../cards/EvidenceCard";
import CommentsForm from "../forms/CommentsForm";
import { RootState } from "@/main/store/store";
import { useSelector } from "react-redux";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import usersService from "@/modules/projects/composition/usersService";
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface Props {
  task: TaskModel;
  tags: TagModel[];
  onRefresh: () => void;
  onClose: () => void;
  handleDeleteTask: (task: TaskModel) => void;
  handleEditTask: (task: TaskModel) => void;
  handleDuplicateTask: (task: TaskModel) => void;
  handleMoveTaskProject: () => void;
}

const ModalDetailTask = ({
  task,
  onRefresh,
  handleDeleteTask,
  handleDuplicateTask,
  handleMoveTaskProject,
  handleEditTask,
  onClose,
  tags,
}: Props) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const project = useSelector((state: RootState) => state.project);
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [columns, setColumns] = useState<ColumnModel[]>([]);
  const theme = useTheme();
  const [evidences, setEvidences] = useState<EvidenceModel[]>([]);
  const [evidence, setEvidence] = useState<EvidenceModel>();
  const [users, setUsers] = useState<UserModel[]>([]);
  const open = Boolean(anchorEl);
  const id = open ? "settings-popover" : undefined;
  const [evidencesChecked, setEvidencesChecked] = useState(task.is_evidence);
  const myTags = tags.filter((u) => task.tags?.includes(u.id!));
  const allProjectTasks =
    project.columns?.flatMap((column) => column.tasks || []) || [];
  const taskColumnIndex =
    project.columns?.findIndex(
      (column) => String(column.id) === String(task.column),
    ) ?? -1;
  const taskProgress =
    task.status === "Completed"
      ? 100
      : (project.columns?.length ?? 0) <= 1 || taskColumnIndex < 0
        ? 0
        : Math.round((taskColumnIndex / (project.columns!.length - 1)) * 100);
  const relatedTaskNames = allProjectTasks
    .filter((projectTask) => task.dependencies?.includes(projectTask.id!))
    .map((projectTask) => projectTask.name)
    .filter(Boolean);
  // const isAssigned = task.assign?.includes(user!.id) || (task.active===false && task.in_charge!.id === user?.id);

  const [modalStates, setModalStates] = useState<{
    modal_evidence_form: boolean;
    modal_open_files: boolean;
    modal_open_comments: boolean;
  }>({
    modal_evidence_form: false,
    modal_open_files: false,
    modal_open_comments: false,
  });

  const handleModalClose = () => {
    setModalStates((prev) => ({
      ...prev,
      modal_evidence_form: false,
      modal_open_files: false,
      modal_open_comments: false,
    }));
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEvidencesChecked(event.target.checked);
    patchColumns(task.id!, event.target.checked);
    onRefresh();
  };
  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleClickDelete = async () => {
    handleDeleteTask(task);
  };

  const handleClickEdit = async () => {
    handleEditTask(task);
  };

  const handleClickDuplicate = async () => {
    handleDuplicateTask(task);
  };

  const handleClickMoveTaskProject = async () => {
    handleMoveTaskProject();
  };

  const handleCreateEvidence = async () => {
    setModalStates((prev) => ({ ...prev, modal_evidence_form: true }));
    setEvidence({});
  };

  const handleOpenFiles = async (evidence: EvidenceModel) => {
    setEvidence(evidence);
    setModalStates((prev) => ({ ...prev, modal_open_files: true }));
  };

  const handleOpenComments = async (evidence: EvidenceModel) => {
    setEvidence(evidence);
    setModalStates((prev) => ({ ...prev, modal_open_comments: true }));
  };

  const handleUpdateEvidence = async (evidence: EvidenceModel) => {
    setModalStates((prev) => ({ ...prev, modal_evidence_form: true }));
    setEvidence(evidence);
  };

  const handleDeleteEvidence = async (project: EvidenceModel) => {
    try {
      await evidenceService.deleteEvidence(project.id!);
      handleRefreshDataEvidences();
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  const handleRefreshDataEvidences = async () => {
    await getEvidences();
    onRefresh();
  };
  const isCreator = task.in_charge?.id === user?.id;
  const isAssigned = task.assign?.includes(user!.id);
  const isActive = task.active;

  const canEdit =
    (isActive && (isCreator || isAssigned)) || (!isActive && isCreator);
  const canDuplicate = isActive && isCreator;
  const canMove = isActive && isCreator;
  const canDelete = isCreator;

  // Mostrar botón del popover si hay al menos una acción habilitada
  const hasAnyPermission = canEdit || canDuplicate || canMove || canDelete;

  const information_task = [
    {
      label: "Prioridad",
      value:
        (
          { High: "Alta", Medium: "Media", Low: "Baja" } as Record<
            string,
            string
          >
        )[task.priority ?? ""] || task.priority,
    },
    {
      label: "Estado",
      value:
        (
          {
            In_Progress: "En progreso",
            Pending: "Pendiente",
            Completed: "Completada",
          } as Record<string, string>
        )[task.status ?? ""] || task.status,
    },
    {
      label: "Columna",
      value: project.columns?.find((column) => column.id === task.column)?.name,
    },
    {
      label: "Fecha de inicio",
      value: task.start_date ? formatDateCR(task.start_date) : "Sin definir",
    },
    {
      label: "Fecha de finalización",
      value: task.end_date ? formatDateCR(task.end_date) : "Sin definir",
    },
    {
      label: "Tareas relacionadas",
      value: relatedTaskNames.length
        ? relatedTaskNames.join(", ")
        : "Sin tareas relacionadas",
    },
  ];

  const optionsPopover = [
    {
      icon: <EditIcon sx={{ mr: 1, color: "text.primary" }} />,
      labelKey: "Editar tarea",
      onClick: canEdit ? handleClickEdit : null,
      disabled: !canEdit,
    },
    {
      icon: <ContentCopyIcon sx={{ mr: 1, color: "text.primary" }} />,
      labelKey: "Duplicar Tarea",
      onClick: canDuplicate ? handleClickDuplicate : undefined,
      disabled: !canDuplicate,
    },
    {
      icon: <MoveDownIcon sx={{ mr: 1, color: "text.primary" }} />,
      labelKey: "Mover tarea de proyecto",
      onClick: canMove ? handleClickMoveTaskProject : undefined,
      disabled: !canMove,
    },
    {
      icon: <DeleteIcon sx={{ mr: 1, color: theme.palette.error.main }} />,
      labelKey: "Eliminar Tarea",
      onClick: canDelete ? handleClickDelete : undefined,
      disabled: !canDelete,
    },
  ];

  // Funciones para cargar datos básicos
  const getUsers = async () => {
    try {
      const users = await usersService.getUsers();
      setUsers(users);
    } catch {
      notify.error("Error al cargar usuarios");
    }
  };

  const patchColumns = async (id: number, state: boolean) => {
    await tasksService.patchTaskToggleEvidence(id, state);
  };

  const getEvidences = useCallback(async () => {
    const response = await evidenceService.getEvidences(task.id);
    const items = Array.isArray(response)
      ? response
      : (response as unknown as { results?: EvidenceModel[] }).results || [];
    setEvidences(items);
  }, [task.id]);

  const handleCommentCountChange = useCallback(
    (count: number) => {
      if (!evidence?.id) return;
      setEvidences((current) =>
        current.map((item) =>
          item.id === evidence.id ? { ...item, comments_count: count } : item,
        ),
      );
      setEvidence((current) =>
        current?.id === evidence.id
          ? { ...current, comments_count: count }
          : current,
      );
    },
    [evidence?.id],
  );

  useEffect(() => {
    getUsers();
  }, []);

  useEffect(() => {
    if (evidencesChecked) {
      getEvidences();
    }
  }, [evidencesChecked, getEvidences]);

  return (
    <ScrollBox
      styles={{
        padding: "clamp(16px, 4vw, 32px)",
      }}
    >
      <Box
        className="task-detail"
        sx={{ width: "100%", "--task-accent": theme.palette.primary.main }}
      >
        <Box sx={{ width: "100%", display: "flex", justifyContent: "end" }}>
          <Box
            display={"flex"}
            justifyContent={"space-between"}
            alignItems={"center"}
          >
            {hasAnyPermission && (
              <IconButton
                aria-label="Opciones de la tarea"
                onClick={handleMenuClick}
                sx={{
                  position: "absolute",
                  right: 50,
                  top: 8,
                }}
              >
                <MoreHorizIcon color="primary" />
              </IconButton>
            )}

            <IconButton
              aria-label="Cerrar detalle de tarea"
              onClick={onClose}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
              }}
            >
              <ClearIcon />
            </IconButton>
          </Box>
          <Popover
            id={id}
            open={open}
            anchorEl={anchorEl}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "left",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            PaperProps={{
              sx: {
                borderRadius: 2,
                boxShadow: theme.shadows[4],
                bgcolor: theme.palette.background.paper,
                minWidth: 200,
                p: 1,
              },
            }}
          >
            {optionsPopover.map(
              (option, index) =>
                option && (
                  <Box key={index}>
                    <MenuItem
                      disabled={option.disabled}
                      onClick={() => {
                        option.onClick();
                        handleMenuClose();
                      }}
                    >
                      {option.icon}

                      {option.labelKey}
                    </MenuItem>

                    {index < optionsPopover.length - 1 && (
                      <Divider sx={{ opacity: 0.2, mx: 1 }} />
                    )}
                  </Box>
                ),
            )}
          </Popover>
        </Box>
        <Typography
          variant="overline"
          sx={{
            color: "text.secondary",
            fontSize: 10,
            letterSpacing: ".15em",
            fontWeight: 700,
          }}
        >
          DETALLE DE LA TAREA
        </Typography>
        <Typography
          variant="h4"
          textAlign="left"
          fontWeight={700}
          color="primary"
          sx={{
            letterSpacing: "-.04em",
            lineHeight: 1.2,
            mt: 0.75,
            overflowWrap: "anywhere",
          }}
        >
          {task.name}
        </Typography>

        <Box
          sx={{
            mt: 2,
            maxWidth: 620,
            p: 1.75,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2.5,
            bgcolor: alpha(theme.palette.primary.main, 0.025),
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 2,
              mb: 0.9,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
            >
              AVANCE DEL PROYECTO
            </Typography>
            <Typography variant="body2" fontWeight={750}>
              {taskProgress}%
            </Typography>
          </Box>
          <Box
            role="progressbar"
            aria-valuenow={taskProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Avance de la tarea según su columna"
            sx={{
              height: 7,
              borderRadius: 99,
              bgcolor: "action.hover",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: `${taskProgress}%`,
                height: "100%",
                borderRadius: 99,
                bgcolor: taskProgress === 100 ? "success.main" : "primary.main",
                transition: "width .35s ease",
              }}
            />
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 0.8, display: "block" }}
          >
            {taskProgress === 100
              ? "Tarea en la etapa final"
              : `${Math.max(0, (project.columns?.length ?? 0) - 1 - Math.max(taskColumnIndex, 0))} etapas para la última columna`}
          </Typography>
        </Box>

        <Grid container spacing={2} mt={2}>
          <Grid item xs={12} sm={12} md={12}>
            <Box display="flex" flexDirection="column">
              <Typography
                variant="subtitle1"
                sx={{ color: "text.secondary", fontSize: 12, fontWeight: 600 }}
              >
                Descripción
              </Typography>
              <Box
                mt={1}
                p={2}
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.045),
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    lineHeight: 1.75,
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {task.description || "Sin descripción"}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box display={"flex"} alignItems={"center"} mt={3}>
          <Box display={"flex"} mr={2}>
            <PersonIcon color="primary" />
            <Typography ml={1} sx={{ color: "text.secondary", fontSize: 12 }}>
              Tarea creada por {task.in_charge?.first_name}{" "}
              {task.in_charge?.last_name}
            </Typography>
          </Box>
        </Box>

        <Box mt={3}>
          <Typography
            variant="subtitle1"
            sx={{ color: "text.secondary", fontSize: 12, fontWeight: 600 }}
            mb={1}
          >
            Responsables
          </Typography>

          {task.assign && task.assign.length > 0 ? (
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
              {users
                .filter((u) => task.assign?.includes(u.id))
                .map((user: UserModel) => (
                  <Chip
                    key={user.id}
                    avatar={
                      <ProtectedAvatar source={user.photo}>
                        {!user.photo &&
                          `${user.first_name[0]}${user.last_name[0]}`}
                      </ProtectedAvatar>
                    }
                    label={`${user.first_name} ${user.last_name}`}
                    variant="outlined"
                    sx={{
                      justifyContent: "flex-start",
                      width: "fit-content",
                      bgcolor: alpha(theme.palette.primary.main, 0.035),
                      borderColor: "divider",
                      fontSize: 11,
                    }}
                  />
                ))}
            </Stack>
          ) : (
            <Typography ml={2} sx={{ color: "text.primary" }}>
              Sin usuarios asignados
            </Typography>
          )}
        </Box>

        <Grid container spacing={2} mt={2}>
          {information_task.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Box
                display="flex"
                flexDirection="column"
                sx={{
                  height: "100%",
                  p: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.025),
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: "text.secondary",
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  {item.label}
                </Typography>
                <Box mt={0.75}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {item.value || "Sin definir"}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>

        {myTags.length > 0 && (
          <Grid container spacing={2} my={2} p={1}>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                overflowX: "auto",
                maxWidth: "100%", // para no sobrepasar el contenedor padre
                py: 1,
                "&::-webkit-scrollbar": {
                  height: 6,
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: "rgba(0,0,0,0.3)",
                  borderRadius: 3,
                },
                scrollbarWidth: "thin",
                scrollbarColor: "rgba(0,0,0,0.3) transparent",
              }}
            >
              {myTags?.map((tag: TagModel, index: number) => (
                <Chip
                  label={tag.name}
                  key={index}
                  sx={{ background: tag.color }}
                />
              ))}
            </Box>
          </Grid>
        )}

        <Grid
          container
          spacing={2}
          sx={{ mt: 3, pt: 2, borderTop: "1px solid", borderColor: "divider" }}
        >
          <Grid item>
            <FormControlLabel
              control={
                <Switch
                  disabled={!(isAssigned && task.active === true)}
                  checked={evidencesChecked}
                  onChange={handleCheckboxChange}
                  color="primary"
                />
              }
              label={
                <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                  Habilitar evidencias
                </Typography>
              }
            />
          </Grid>

          {evidencesChecked && (
            <Grid container item spacing={2}>
              <Grid item>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 650, fontSize: 17 }}
                  >
                    Evidencias
                  </Typography>
                  <Chip
                    label={evidences.length}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: 10,
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      color: "primary.main",
                    }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Button
                  disabled={!(isAssigned && task.active === true)}
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<NoteAddIcon />}
                  onClick={handleCreateEvidence}
                  sx={{
                    textTransform: "none",
                    py: 1.2,
                    borderRadius: 2,
                    fontSize: 12,
                    boxShadow: "none",
                  }}
                >
                  Agregar nueva evidencia
                </Button>
              </Grid>

              <Grid item xs={12} rowGap={2}>
                <ScrollBox
                  styles={{
                    background: "background.dark",
                    overflowY: evidences.length > 2 ? "auto" : "visible",
                    maxHeight: evidences.length > 2 ? 420 : "auto",
                  }}
                >
                  {evidences.map((evidence, index) => (
                    <Box key={evidence.id} mb={3}>
                      {" "}
                      {/* 👈 agrega espacio entre cartas */}
                      <EvidenceCard
                        evidence={evidence}
                        handleDelete={handleDeleteEvidence}
                        task={task}
                        handleUpdate={handleUpdateEvidence}
                        handleOpenFiles={handleOpenFiles}
                        handleOpenComments={handleOpenComments}
                        isAssigned={isAssigned!}
                      />
                    </Box>
                  ))}
                </ScrollBox>
              </Grid>
            </Grid>
          )}
        </Grid>

        {/* modal de formulario de evidencias */}

        <CustomModal
          open={modalStates.modal_evidence_form}
          onClose={handleModalClose}
          widthModal="500px"
        >
          <EvidenceForm
            task={task}
            onRefresh={handleRefreshDataEvidences}
            onClose={handleModalClose}
            evidence={evidence}
          />
        </CustomModal>

        {/* modal  de comentarios */}

        <CustomModal
          open={modalStates.modal_open_comments}
          onClose={handleModalClose}
          widthModal="900px"
        >
          <CommentsForm
            onRefresh={handleRefreshDataEvidences}
            onClose={handleModalClose}
            evidence={evidence}
            onCommentCountChange={handleCommentCountChange}
          />
        </CustomModal>

        {/* modal de Archivos */}

        <Dialog
          fullScreen
          open={modalStates.modal_open_files}
          onClose={handleModalClose}
          TransitionComponent={Transition}
        >
          <ModalViewFiles evidence={evidence!} onClose={handleModalClose} />
        </Dialog>
      </Box>
    </ScrollBox>
  );
};

export default ModalDetailTask;
