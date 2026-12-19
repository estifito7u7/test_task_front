/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// eslint-disable-next-line react-hooks/exhaustive-deps
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import "dayjs/locale/es";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import { useEffect, useState } from "react";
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
import dayjs from "dayjs";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import evidenceService from "@/modules/projects/application/services/EvidencesService";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import CustomModal from "@/core/ui/components/Modal";
import EvidenceForm from "../Forms/EvidenceForm";
import { notify } from "@/core/ui/components/NotifyToast";
import ModalViewFiles from "./ModalViewFiles";
import React from "react";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import { TransitionProps } from "@mui/material/transitions/transition";
import { Slide, Dialog, Chip, Stack, Avatar, Divider, useTheme, MenuItem } from "@mui/material";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import tasksService from "@/modules/projects/application/services/TasksService";
import EvidenceCard from "../Cards/EvidenceCard";
import CommentsForm from "../Forms/CommentsForm";
import { RootState } from "@/main/store/store";
import { useSelector } from "react-redux";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import usersService from "@/modules/projects/application/services/UsersService";
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>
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
  const theme = useTheme()
  const [evidences, setEvidences] = useState<EvidenceModel[]>([]);
  const [evidence, setEvidence] = useState<EvidenceModel>();
  const [users, setUsers] = useState<UserModel[]>([]);
  const open = Boolean(anchorEl);
  const id = open ? "settings-popover" : undefined;
  const [evidencesChecked, setEvidencesChecked] = useState(task.is_evidence);
  const myTags = tags.filter((u) => task.tags!.includes(u.id!));
  const allProjectTasks = project.columns?.flatMap((column) => column.tasks || []) || [];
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
    const res = await getEvidences();
    setEvidences(res.results);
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
    { label: "Prioridad", value: task.priority },
    { label: "Status", value: task.status },
    {
      label: "Columna",
      value: project.columns!.find((column) => column.id === task.column)?.name,
    },
    {
      label: "Fecha de inicio",
      value: dayjs(task.start_date).format("DD-MM-YYYY"),
    },
    {
      label: "Fecha de Finalización",
      value: dayjs(task.end_date).format("DD-MM-YYYY"),
    },
    {
      label: "prueba",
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

  const getEvidences = async () => {
    const evidences = await evidenceService.getEvidences(task.id);
    setEvidences(evidences.results);
  };

  useEffect(() => {
    getUsers();
  }, []);

  useEffect(() => {
    if (evidencesChecked) {
      getEvidences();
    }
  }, [evidencesChecked]);


  return (
    <ScrollBox
      styles={{
        padding: "2rem",
      }}
    >
      <Box sx={{ width: "100%" }}>
        <Box sx={{ width: "100%", display: "flex", justifyContent: "end" }}>
          <Box
            display={"flex"}
            justifyContent={"space-between"}
            alignItems={"center"}
          >
            {hasAnyPermission && (
              <IconButton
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
          )
      )}
    </Popover>
        </Box>
        <Typography
          variant="h4"
          textAlign="left"
          fontWeight={600}
          color="primary"
        >
          {task.name}
        </Typography>

        <Grid container spacing={2} mt={2}>
          <Grid item xs={12} sm={12} md={12}>
            <Box display="flex" flexDirection="column">
              <Typography variant="subtitle1" sx={{ color: "text.primary" }}>
                Descripcion
              </Typography>
              <Box mt={1} p={1} bgcolor="primary.main" borderRadius={1}>
                <Typography>{task.description}</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box display={"flex"} alignItems={"center"} mt={3}>
          <Box display={"flex"} mr={2}>
            <PersonIcon color="primary" />
            <Typography ml={2} sx={{ color: "text.primary" }}>
              Tarea creada por {task.in_charge?.first_name}{" "}
              {task.in_charge?.last_name}
            </Typography>
          </Box>
        </Box>

        <Box mt={3}>
          <Typography variant="subtitle1" sx={{ color: "text.primary" }} mb={2}>
            Responsables
          </Typography>

          {task.assign && task.assign.length > 0 ? (
            <Stack direction="row" spacing={1}>
              {users
                .filter((u) => task.assign?.includes(u.id))
                .map((user: UserModel) => (
                  <Chip
                    key={user.id}
                    avatar={
                      <Avatar src={user.photo}>
                        {!user.photo &&
                          `${user.first_name[0]}${user.last_name[0]}`}
                      </Avatar>
                    }
                    label={`${user.first_name} ${user.last_name}`}
                    variant="outlined"
                    sx={{
                      justifyContent: "flex-start",
                      width: "fit-content",
                      mt: 2,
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
              <Box display="flex" flexDirection="column">
                <Typography variant="subtitle1" sx={{ color: "text.primary" }}>
                  {item.label}
                </Typography>
                <Box mt={1} p={1} bgcolor="primary.main" borderRadius={1}>
                  <Typography>{item.value}</Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={2} my={4} p={1}>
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

        <Grid container spacing={2}>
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
              label="Evidencias"
            />
          </Grid>

          {evidencesChecked && (
            <Grid container item spacing={2}>
              <Grid item>
                <Typography variant="h6">Evidencias</Typography>
              </Grid>

              <Grid item xs={12}>
                <Button
                  disabled={!(isAssigned && task.active === true)}
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<NoteAddIcon />}
                  onClick={handleCreateEvidence}
                  sx={{ textTransform: "none", py: 1.2, borderRadius: 2 }}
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
