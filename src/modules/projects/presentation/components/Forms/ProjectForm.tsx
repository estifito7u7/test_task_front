import AppForm from "@/core/ui/components/AppForm";
import {
  Button,
  TextField,
  Typography,
  Box,
  Autocomplete,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Divider,
  useTheme,
  Alert,
  Tooltip,
  IconButton,
  ButtonBase,
} from "@mui/material";
import GroupIcon from "@mui/icons-material/Group";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import * as yup from "yup";
import { Formik, FormikHelpers } from "formik";
import { useEffect, useMemo, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import projectService from "@/modules/projects/composition/projectService";
import { notify } from "@/core/ui/components/NotifyToast";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import usersService from "@/modules/projects/composition/usersService";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import MultiInputGroup from "@/core/ui/components/MultiInputTag";
import { t } from "i18next";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import tagsService from "@/modules/projects/composition/tagsService";
import templatesService from "@/modules/templates/composition/templatesService";
import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Http from "@/core/api/Http";
import { isAxiosError } from "axios";
import { useWebSocket } from "@/core/websocket/useWebSocket";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { convertToBase64 } from "@/core/utils/convertToBase64";
import { blobToBase64 } from "@/core/utils/coverttoUrlBase64";
import { fetchProtectedBlob } from "@/core/ui/hooks/useProtectedImage";
import ProtectedAvatar from "@/core/ui/components/ProtectedAvatar";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SaveIcon from "@mui/icons-material/Save";
import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import ModalImportGroup from "../modals/ModalImportGroup";
import {
  IMAGE_FILE_ACCEPT,
  validateImageUpload,
} from "@/core/utils/imageUploadValidation";
import { COSTA_RICA_TIMEZONE, dayjsInCostaRica } from "@/core/utils/dateTime";

interface Props {
  handleRefreshData: () => void;
  handleCloseModal: () => void;
  project: ProjectModel;
  handleWidthModel: (state: boolean) => void;
}

const PERMISSIONS = [
  { code: "create_task", label: "Crear Tarea" },
  { code: "view_information_project", label: "Ver información" },
  { code: "create_evidences", label: "Crear evidencias" },
  { code: "edit_evidences", label: "Editar evidencias" },
  { code: "delete_evidences", label: "Eliminar evidencias" },
  { code: "create_comments", label: "Crear comentarios" },
  { code: "edit_task", label: "Editar tarea" },
  { code: "delete_task", label: "Eliminar tarea" },
  { code: "manage_users", label: "Administrar usuarios" },
  { code: "view_review_project", label: "Ver revisión" },
];

const DEFAULT_PERMISSIONS = ["view_information_project", "create_comments"];

function generateCode(length = 10): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const ProjectForm = ({
  handleRefreshData,
  handleCloseModal,
  project,
  handleWidthModel,
}: Props) => {
  const { user, access } = useSelector((state: RootState) => state.auth);
  const title = isEmptyObject(project) ? "Crear Proyecto" : "Editar Proyecto";
  const [showPermissionsGrid, setShowPermissionsGrid] = useState(false);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [templates, setTemplates] = useState<TemplateModel[]>([]);
  const [tags, setTags] = useState<TagModel[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserModel[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<UserModel[]>([]);
  const displayedUsers = useMemo(
    () => [
      ...new Map(
        [...selectedUsers, ...invitedUsers].map((member) => [
          member.id,
          member,
        ]),
      ).values(),
    ],
    [selectedUsers, invitedUsers],
  );
  const [generatedCode] = useState(generateCode());
  const invitationCode = isEmptyObject(project)
    ? generatedCode
    : project.code || generatedCode;
  const [selectedUserId, setSelectedUserId] = useState<number>();
  const [activeBUtton, setActiveButon] = useState<boolean>(true);

  const [openGroupImport, setOpenGroupImport] = useState(false);
  const [photoUploadError, setPhotoUploadError] = useState("");
  const [myGroups, setMyGroups] = useState<GroupModel[]>([]); // tipo Group de tu modelo

  const [userPermissions, setUserPermissions] = useState<{
    [key: number]: string[];
  }>({});
  const theme = useTheme();
  const initialForm: ProjectModel = {
    in_charge_id: user?.id,
    assign: user?.id ? [user.id] : [],
    tags: [],
    photo: "",
    name: "",
    description: "",
    priority: "",
    template: "",
    code: generatedCode,
    start_date: "",
    end_date: "",
    permissionsInput: [],
    active: true,
  };

  const [selectedGroupForImport, setSelectedGroupForImport] =
    useState<GroupModel | null>(null);

  const handleImportGroup = (group: GroupModel) => {
    setSelectedGroupForImport(group);
  };

  // En el useEffect de invitedUsers o donde sea, verifica si hay grupo seleccionado
  useEffect(() => {
    if (selectedGroupForImport && !isEmptyObject(project)) return; // Solo en creación

    if (selectedGroupForImport) {
      // Llamar a importGroupMembers DESDE el scope de Formik via ref o callback
      // Pero la forma más simple es usar selectedUsers directamente
      if (
        selectedGroupForImport.members &&
        selectedGroupForImport.members.length > 0
      ) {
        setSelectedUsers((prev) => {
          const existingIds = new Set(prev.map((u) => u.id));
          const newUsers = selectedGroupForImport!.members!.filter(
            (member: UserModel) => !existingIds.has(member.id),
          );

          if (newUsers.length === 0) return prev;

          const updated = [...prev, ...newUsers];
          notify.success(
            `Agregados ${newUsers.length} miembros de "${selectedGroupForImport!.name}"`,
          );
          setSelectedGroupForImport(null);
          setOpenGroupImport(false);
          return updated;
        });
      }
    }
  }, [selectedGroupForImport]);

  const validationSchema = yup.object({
    name: yup.string().required("El nombre es requerido"),
    description: yup.string().required("La descripción es requerida"),
    assign: yup.array().min(1, "Debe seleccionar al menos un usuario"),
    priority: yup.string().required("La prioridad es requerida"),
    photo: yup.mixed().required("La foto es requerida"),
  });

  const togglePermission = (permCode: string) => {
    if (selectedUserId === undefined) return;
    setUserPermissions((prev) => {
      const current = prev[selectedUserId] || [];
      const hasPermission = current.includes(permCode);
      const updated = hasPermission
        ? current.filter((p) => p !== permCode)
        : [...current, permCode];
      return { ...prev, [selectedUserId]: updated };
    });
  };

  const handleUserClick = (userId: number) => {
    setSelectedUserId(userId);
  };

  // Funciones para cargar datos básicos
  const getUsers = async () => {
    try {
      const users = await usersService.getUsers();
      setUsers(users);
    } catch {
      notify.error("Error al cargar usuarios");
    }
  };

  const getTags = async () => {
    try {
      if (project.id) {
        const tags = await tagsService.getTags(project.id);
        setTags(tags);
      }
    } catch {
      notify.error("Error al cargar tags");
    }
  };

  const getTemplates = async () => {
    try {
      if (user?.id) {
        const templates = await templatesService.getTemplates(user.id);
        setTemplates(templates.results);
      }
    } catch {
      notify.error("Error al cargar plantillas");
    }
  };

  const fetchInvitedUsers = async (code: string, silent = false) => {
    if (!code.trim()) {
      setInvitedUsers([]);
      return;
    }
    try {
      const invited = await Http.get<unknown>("api/projects/invitations/", {
        params: { code },
      });
      const payload = invited.data as
        | {
            users?: unknown[];
            members?: unknown[];
            participants?: unknown[];
            user_ids?: unknown[];
            results?: unknown[];
            invited_users?: unknown[];
            invitations?: unknown[];
          }
        | unknown[]
        | null;
      const records = Array.isArray(payload)
        ? payload
        : payload && typeof payload === "object"
          ? (payload.users ??
            payload.members ??
            payload.participants ??
            payload.user_ids ??
            payload.invited_users ??
            payload.invitations ??
            payload.results ??
            ("data" in payload && Array.isArray(payload.data)
              ? payload.data
              : []))
          : [];
      const normalizedUsers = records
        .map((record) =>
          typeof record === "number" || typeof record === "string"
            ? users.find((candidate) => candidate.id === Number(record))
            : record,
        )
        .map((record) =>
          record && typeof record === "object"
            ? "user" in record
              ? record.user
              : "user_detail" in record
                ? record.user_detail
                : "member" in record
                  ? record.member
                  : record
            : record,
        )
        .map((record) => {
          if (!record || typeof record !== "object" || !("id" in record))
            return null;
          const id = Number(record.id);
          return Number.isFinite(id) ? ({ ...record, id } as UserModel) : null;
        })
        .filter((record): record is UserModel => record !== null);
      setInvitedUsers(normalizedUsers);
    } catch (error) {
      // A new invitation code may not have a stored invitation yet.
      if (isAxiosError(error) && error.response?.status === 404) {
        setInvitedUsers([]);
        return;
      }
      if (!silent)
        notify.error("Error al cargar usuarios invitados por código");
    }
  };

  const groupedTemplates = templates
    .sort((a, b) => (a.user === null ? -1 : b.user === null ? 1 : 0))
    .map((template) => ({
      ...template,
      group:
        template.user === null ? "Plantillas por defecto" : "Mis plantillas",
    }));

  const handlePut = async (values: ProjectModel) => {
    try {
      await projectService.putProject({ ...values, in_charge_id: user?.id });
      notify.success("Proyecto actualizado correctamente");
      handleRefreshData();
    } catch {
      notify.error("Error al actualizar el proyecto");
    }
  };

  const handlePost = async (values: ProjectModel) => {
    try {
      await projectService.postProject({
        ...values,
        name: values.name?.trim() ?? "",
      });
      notify.success("Proyecto creado correctamente");
      handleRefreshData();
    } catch {
      notify.error("Error al crear el proyecto");
    }
  };

  const loadGroups = async () => {
    try {
      const res = await Http.get("http://127.0.0.1:8000/api/groups/");
      setMyGroups(res.data.results || res.data);
      console.log(res.data.results);
    } catch (err) {
      notify.error("No se pudieron cargar los grupos");
    }
  };

  useEffect(() => {
    if (openGroupImport && myGroups.length === 0) {
      loadGroups();
    }
  }, [openGroupImport]);

  const handleViewPermissions = (): void => {
    setShowPermissionsGrid((prev) => !prev);
  };

  const handleSubmit = async (
    values: ProjectModel,
    helpers: FormikHelpers<ProjectModel>,
  ) => {
    const dataToSend = {
      ...values,
      assign: displayedUsers.map((member) => member.id),
      permissions_input: displayedUsers.map((user) => ({
        user: user.id,
        permissions: userPermissions[user.id] || [],
      })),
    };

    try {
      if (isEmptyObject(project)) {
        await handlePost(dataToSend);
      } else {
        await handlePut(dataToSend);
      }
      helpers.resetForm();
      handleCloseModal();
    } catch {
      notify.error("Error al guardar el proyecto");
    }
  };

  useEffect(() => {
    handleWidthModel(showPermissionsGrid);
  }, [showPermissionsGrid]);

  // Asigna permisos al usuario actual al crear el proyecto.
  useEffect(() => {
    if (!isEmptyObject(project)) return;
    if (!user?.id) return;

    setUserPermissions({
      [user.id]: PERMISSIONS.map((perm) => perm.code),
    });
  }, [project, user]);

  // 👉 Para proyecto existente: copiar permisos actuales + asignar default a otros
  useEffect(() => {
    if (isEmptyObject(project)) return;
    if (!Array.isArray(project.assign) || !Array.isArray(project.permissions))
      return;

    const newPermissions: { [key: number]: string[] } = {};

    // Copiar permisos existentes
    project.permissions.forEach(
      (item: { user: number; permissions: string[] }) => {
        newPermissions[item.user] = item.permissions;
      },
    );

    // Asignar permisos por defecto a los asignados sin permisos explícitos
    const assignedIds = project.assign; // ya es array de IDs
    const existingPermissionIds = project.permissions.map((p) => p.user);

    assignedIds.forEach((assignedId) => {
      const isCurrentUser = assignedId === user?.id;
      const alreadyHasPermissions = existingPermissionIds.includes(assignedId);

      if (!alreadyHasPermissions && !isCurrentUser) {
        newPermissions[assignedId] = DEFAULT_PERMISSIONS.map((perm) => perm);
      }
    });

    setUserPermissions(newPermissions);
  }, [project, user]);

  useEffect(() => {
    getUsers();
    getTags();
    getTemplates();
  }, []);

  useEffect(() => {
    if (!invitationCode) return;
    void fetchInvitedUsers(invitationCode, true);
    const syncTimer = window.setInterval(() => {
      void fetchInvitedUsers(invitationCode, true);
    }, 3000);
    return () => window.clearInterval(syncTimer);
  }, [invitationCode]);

  useWebSocket(
    invitationCode ? `/ws/invitations/${invitationCode}/` : null,
    access,
    (data) => {
      const eventUser =
        data.user ??
        data.invited_user ??
        data.invitation?.user ??
        (data.id != null && (data.first_name || data.email) ? data : null);
      if (eventUser && typeof eventUser === "object" && "id" in eventUser) {
        const id = Number(eventUser.id);
        if (Number.isFinite(id)) {
          setInvitedUsers((previous) =>
            previous.some((item) => item.id === id)
              ? previous
              : [...previous, { ...eventUser, id } as UserModel],
          );
        }
      }
      if (data.type === "invitation_update" || data.type === "resync") {
        void fetchInvitedUsers(invitationCode, true);
      }
    },
  );

  useEffect(() => {
    if (!invitedUsers.length) return;
    setSelectedUsers((previous) => {
      const ids = new Set(previous.map((item) => item.id));
      const additions = invitedUsers.filter((item) => !ids.has(item.id));
      return additions.length ? [...previous, ...additions] : previous;
    });
    setUserPermissions((previous) => {
      const next = { ...previous };
      invitedUsers.forEach((item) => {
        if (item.id != null && !next[item.id])
          next[item.id] = [...DEFAULT_PERMISSIONS];
      });
      return next;
    });
  }, [invitedUsers]);

  return (
    <Box sx={{ width: "100%" }}>
      <Formik
        initialValues={!isEmptyObject(project) ? project : initialForm}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {(formik) => {
          useEffect(() => {
            if (!isEmptyObject(project)) {
              const matchedUsers = users.filter((u) =>
                project.assign?.includes(u.id),
              );

              const loadPhotoBase64 = async () => {
                try {
                  if (project.photo) {
                    // La foto vive en /media/ y exige Authorization: se descarga autenticada.
                    const blob = await fetchProtectedBlob(project.photo);
                    if (blob) {
                      const base64 = await blobToBase64(blob);
                      formik.setFieldValue("photo", base64);
                    }
                  }

                  formik.setFieldValue("tags", tags);
                } catch (error) {
                  console.error("Error convirtiendo URL a base64:", error);
                }
              };

              loadPhotoBase64();

              setSelectedUsers([
                ...new Map(
                  [...matchedUsers, ...invitedUsers].map((member) => [
                    member.id,
                    member,
                  ]),
                ).values(),
              ]);
              formik.setFieldValue("tags", tags);
            } else {
              if (user && users.length > 0) {
                const current = users.find((u) => u.id === user.id);
                if (current) {
                  setSelectedUsers((previous) =>
                    previous.some((u) => u.id === current.id)
                      ? previous
                      : [current, ...previous],
                  );
                }
              }
            }
          }, [project, users]);
          useEffect(() => {
            if (project.active !== false) return;

            if (formik.values.end_date === project.end_date) {
              setActiveButon(false);
            } else {
              setActiveButon(true);
            }
          }, [formik.values.end_date, project.end_date, project.active]);

          useEffect(() => {
            if (!formik.values.start_date) {
              const now = dayjs().tz(COSTA_RICA_TIMEZONE).toISOString();
              formik.setFieldValue("start_date", now);
            }
          }, [formik.values.start_date]);
          useEffect(() => {
            formik.setFieldValue(
              "assign",
              displayedUsers.map((u) => u.id),
            );
          }, [displayedUsers]);
          const handleFileChange = async (
            event: React.ChangeEvent<HTMLInputElement>,
          ) => {
            if (event.target.files && event.target.files.length > 0) {
              const file = event.target.files[0];
              event.target.value = "";
              const validationError = validateImageUpload(file);
              if (validationError) {
                setPhotoUploadError(validationError);
                return;
              }

              try {
                const fileBase64 = await convertToBase64(file);
                setPhotoUploadError("");
                void formik.setFieldValue("photo", fileBase64, true);
              } catch (error) {
                console.error("Error al convertir a base64:", error);
                setPhotoUploadError("No se pudo leer la imagen seleccionada.");
              }
            }
          };
          const handleDeleteChip = (userToDelete: UserModel) => () => {
            setSelectedUsers((prev) =>
              prev.filter((u) => u.id !== userToDelete.id),
            );
          };

          const importGroupMembers = (group: GroupModel) => {
            if (!group.members || group.members.length === 0) {
              notify.info("Este grupo no tiene miembros");
              return;
            }

            setSelectedUsers((prev) => {
              const existingIds = new Set(prev.map((u) => u.id));
              const newUsers = group.members!.filter(
                (member: UserModel) => !existingIds.has(member.id),
              );

              if (newUsers.length === 0) {
                notify.info(
                  "Todos los miembros de este grupo ya están agregados",
                );
                return prev;
              }

              const updated = [...prev, ...newUsers];

              // 👈 AHORA formik SÍ existe aquí
              formik.setFieldValue(
                "assign",
                updated.map((u) => u.id),
              );

              notify.success(
                `Se agregaron ${newUsers.length} nuevos miembros desde "${group.name}"`,
              );
              return updated;
            });
          };

          return (
            <AppForm
              onSubmit={formik.handleSubmit}
              sx={{
                "& .project-main-panel": {
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                  p: { xs: 2, md: 3 },
                  bgcolor: "background.paper",
                },
                "& .MuiTypography-h6": {
                  fontSize: 17,
                  letterSpacing: "-.02em",
                },
              }}
            >
              <Box
                sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}
              >
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: "action.hover",
                    color: "primary.main",
                  }}
                >
                  <SettingsIcon />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ mb: 0.5 }}>
                    {title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Organiza los detalles, el equipo y los permisos de tu
                    proyecto.
                  </Typography>
                </Box>
              </Box>
              <Divider />
              <Grid container spacing={3} sx={{ mt: 0 }}>
                {/* Izquierda: campos principales */}
                <Grid item xs={12} lg={showPermissionsGrid ? 5 : 12}>
                  <Box className="project-main-panel">
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 2, fontWeight: 700 }}
                    >
                      Información del proyecto
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          disabled={project.active == false}
                          label="Nombre"
                          name="name"
                          value={formik.values.name}
                          onChange={formik.handleChange}
                          error={
                            formik.touched.name && Boolean(formik.errors.name)
                          }
                          helperText={formik.touched.name && formik.errors.name}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          disabled={project.active == false}
                          fullWidth
                          label="Descripción"
                          multiline
                          minRows={3}
                          name="description"
                          value={formik.values.description}
                          onChange={formik.handleChange}
                          error={
                            formik.touched.description &&
                            Boolean(formik.errors.description)
                          }
                          helperText={
                            formik.touched.description &&
                            formik.errors.description
                          }
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <Typography
                          variant="subtitle2"
                          fontWeight="medium"
                          gutterBottom
                        >
                          Código del proyecto
                        </Typography>
                        <Paper
                          variant="outlined"
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 2,
                            py: 1,
                            borderRadius: 2,
                            fontFamily: "monospace",
                          }}
                        >
                          <Box sx={{ fontSize: 16, fontWeight: "bold" }}>
                            {formik.values.code || "—"}
                          </Box>
                          <Tooltip title="Copiar código">
                            <IconButton
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  formik.values.code || "",
                                );
                                notify.success("Código copiado");
                              }}
                            >
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Paper>
                      </Grid>

                      <Grid item xs={12}>
                        {displayedUsers.length > 0 && (
                          <Box mt={2}>
                            <Typography fontWeight="bold">
                              Usuarios seleccionados
                            </Typography>
                            {[...displayedUsers]
                              .sort((a, b) =>
                                a.id === user!.id
                                  ? -1
                                  : b.id === user!.id
                                    ? 1
                                    : 0,
                              )
                              .map((option) => (
                                <Chip
                                  key={option.id}
                                  label={`${option.first_name} ${option.last_name}`}
                                  onDelete={
                                    option.id !== project.in_charge_id &&
                                    option.id !== user!.id &&
                                    !invitedUsers.some(
                                      (invited) => invited.id === option.id,
                                    )
                                      ? handleDeleteChip(option)
                                      : undefined
                                  }
                                  sx={{ mr: 1, mt: 1 }}
                                />
                              ))}
                          </Box>
                        )}
                      </Grid>

                      {isEmptyObject(project) && (
                        <Grid item xs={12}>
                          <Button
                            variant="outlined"
                            color="secondary"
                            fullWidth
                            startIcon={<GroupIcon />}
                            onClick={() => setOpenGroupImport(true)}
                            sx={{ mb: 2 }}
                          >
                            Importar usuarios de un grupo
                          </Button>
                        </Grid>
                      )}

                      <Grid item xs={12} sm={6}>
                        <TextField
                          disabled={project.active == false}
                          select
                          label="Prioridad"
                          name="priority"
                          fullWidth
                          value={formik.values.priority}
                          onChange={formik.handleChange}
                          error={
                            formik.touched.priority &&
                            Boolean(formik.errors.priority)
                          }
                          helperText={
                            formik.touched.priority && formik.errors.priority
                          }
                        >
                          <MenuItem value="High">Alta</MenuItem>
                          <MenuItem value="Medium">Media</MenuItem>
                          <MenuItem value="Low">Baja</MenuItem>
                        </TextField>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Autocomplete
                          id="template-autocomplete"
                          options={groupedTemplates}
                          groupBy={(option) => option.group}
                          getOptionLabel={(option) => `${option.name}`}
                          isOptionEqualToValue={(option, value) =>
                            option.id === value.id
                          }
                          value={
                            groupedTemplates.find(
                              (t) => t.id === formik.values.template,
                            ) || null
                          }
                          onChange={(event, newValue) => {
                            formik.setFieldValue(
                              "template",
                              newValue ? newValue.id : null,
                            );
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Plantilla"
                              disabled={project.active == false}
                            />
                          )}
                          sx={{ width: "100%" }}
                        />
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DateTimePicker
                            disabled={project.active == false}
                            timezone={COSTA_RICA_TIMEZONE}
                            sx={{ width: "100%" }}
                            format="DD-MM-YYYY HH:mm"
                            label="Fecha de Inicio"
                            value={
                              formik.values.start_date
                                ? dayjsInCostaRica(formik.values.start_date)
                                : null
                            }
                            minDateTime={dayjs().tz(COSTA_RICA_TIMEZONE)}
                            onChange={(date) =>
                              formik.setFieldValue(
                                "start_date",
                                date?.tz(COSTA_RICA_TIMEZONE).toISOString() ||
                                  "",
                              )
                            }
                          />
                        </LocalizationProvider>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <DateTimePicker
                            sx={{ width: "100%" }}
                            timezone={COSTA_RICA_TIMEZONE}
                            format="DD-MM-YYYY HH:mm"
                            label="Fecha de Terminación"
                            value={
                              formik.values.end_date
                                ? dayjsInCostaRica(formik.values.end_date)
                                : null
                            }
                            minDateTime={
                              formik.values.start_date
                                ? dayjsInCostaRica(formik.values.start_date)
                                : dayjs().tz(COSTA_RICA_TIMEZONE)
                            }
                            onChange={(date) =>
                              formik.setFieldValue(
                                "end_date",
                                date?.tz(COSTA_RICA_TIMEZONE).toISOString() ||
                                  "",
                              )
                            }
                          />
                        </LocalizationProvider>
                      </Grid>
                      {project.active === false && (
                        <Grid item xs={12}>
                          <Alert severity="warning">
                            Cambia la fecha para poder seguir usnado el proyecto
                          </Alert>
                        </Grid>
                      )}

                      {!project.active === false && (
                        <Grid item xs={12}>
                          <Typography fontWeight="bold">
                            Configuración de Tags
                          </Typography>
                          <MultiInputGroup t={t} props={formik} />
                        </Grid>
                      )}

                      <Grid item xs={12} sx={{ textAlign: "center" }}>
                        <input
                          accept={IMAGE_FILE_ACCEPT}
                          style={{ display: "none" }}
                          id="project-image-upload"
                          type="file"
                          aria-describedby={
                            photoUploadError ? "project-image-error" : undefined
                          }
                          onChange={handleFileChange}
                        />
                        <label htmlFor="project-image-upload">
                          <Button
                            fullWidth
                            variant="outlined"
                            component="span"
                            sx={{
                              borderRadius: 2,
                              px: 3,
                              py: 1.2,
                              textTransform: "none",
                              fontWeight: 500,
                              "&:hover": {
                                bgcolor: "primary.light",
                                color: "white",
                              },
                            }}
                          >
                            {t("templates.form.fields.image")}
                          </Button>
                        </label>
                        {photoUploadError && (
                          <Typography
                            id="project-image-error"
                            color="error"
                            variant="caption"
                            display="block"
                            sx={{ mt: 1 }}
                          >
                            {photoUploadError}
                          </Typography>
                        )}
                      </Grid>

                      <Grid item xs={12}>
                        <Button
                          disabled={project.active === false}
                          type="button"
                          variant="outlined"
                          color="primary"
                          fullWidth
                          startIcon={
                            showPermissionsGrid ? (
                              <VisibilityOffIcon />
                            ) : (
                              <SettingsIcon />
                            )
                          }
                          sx={{ textTransform: "none", py: 1.5 }}
                          onClick={handleViewPermissions}
                        >
                          {showPermissionsGrid
                            ? "Ocultar configuración de permisos"
                            : "Configuración de permisos"}
                        </Button>
                      </Grid>

                      <Grid item xs={12}>
                        <Button
                          disabled={
                            activeBUtton === false || formik.isSubmitting
                          }
                          type="submit"
                          variant="outlined"
                          color="primary"
                          fullWidth
                          startIcon={<SaveIcon />}
                          sx={{ textTransform: "none", py: 1.5 }}
                        >
                          {formik.isSubmitting
                            ? "Guardando..."
                            : isEmptyObject(project)
                              ? "Crear proyecto"
                              : "Guardar cambios"}
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Divider />
                {/* <Divider orientation="vertical"  /> */}

                {/* Derecha: Usuarios asignados y permisos a la par */}
                {showPermissionsGrid && (
                  <Grid item xs={12} lg={7}>
                    <Grid
                      container
                      spacing={2}
                      sx={{ alignItems: "flex-start" }}
                    >
                      <Grid item xs={12} sm={4} sx={{ height: "100%" }}>
                        <Paper
                          elevation={0}
                          sx={{
                            padding: 2,
                            minHeight: 320,
                            borderRadius: 3,
                            bgcolor: "background.paper",
                            border: "1px solid",
                            borderColor: "divider",
                            textAlign: "left",
                          }}
                        >
                          <Typography
                            variant="h6"
                            gutterBottom
                            fontWeight={700}
                          >
                            Usuarios Asignados
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Selecciona un usuario para administrar sus permisos
                          </Typography>
                          <Box sx={{ mt: 1, mb: 1.5 }}>
                            <Chip
                              size="small"
                              label={`${displayedUsers.length} usuario(s)`}
                              color="primary"
                              variant="outlined"
                            />
                          </Box>
                          <Box
                            sx={{
                              mt: 1,
                              maxHeight: "70vh",
                              overflowX: "hidden",
                              overflowY: "auto",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "stretch",
                              gap: 1,
                              p: 0.5,

                              "&::-webkit-scrollbar": { width: 6 },
                              "&::-webkit-scrollbar-thumb": {
                                backgroundColor: "rgba(100, 100, 100, 0.35)",
                                borderRadius: 3,
                              },
                            }}
                          >
                            {displayedUsers.map((user) => (
                              <Tooltip
                                key={user.id}
                                arrow
                                placement="right"
                                title={
                                  <Box sx={{ p: 0.5 }}>
                                    <Typography
                                      variant="subtitle2"
                                      sx={{ fontWeight: 700 }}
                                    >
                                      {user.first_name} {user.last_name}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      sx={{ display: "block", opacity: 0.9 }}
                                    >
                                      {user.email}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      sx={{ display: "block", mt: 0.5 }}
                                    >
                                      Permisos:{" "}
                                      {(userPermissions[user.id] || []).length}
                                    </Typography>
                                  </Box>
                                }
                              >
                                <ButtonBase
                                  aria-pressed={selectedUserId === user.id}
                                  onClick={() => handleUserClick(user.id)}
                                  sx={{
                                    width: "100%",
                                    minHeight: 68,
                                    justifyContent: "flex-start",
                                    gap: 1.25,
                                    textAlign: "left",
                                    borderRadius: 2,
                                    p: 1,
                                    border: "2px solid",
                                    borderColor:
                                      selectedUserId === user.id
                                        ? "primary.main"
                                        : "transparent",
                                    bgcolor:
                                      selectedUserId === user.id
                                        ? "action.selected"
                                        : "transparent",
                                    cursor: "pointer",
                                    transition: "all .2s ease",
                                    "&:hover": {
                                      transform: "translateY(-1px)",
                                      borderColor: "primary.light",
                                    },
                                  }}
                                >
                                  <ProtectedAvatar
                                    source={user.photo}
                                    sx={{
                                      width: 36,
                                      height: 36,
                                      bgcolor: (theme) =>
                                        theme.palette.mode === "light"
                                          ? theme.palette.primary.main
                                          : theme.palette.primary.dark,
                                    }}
                                  >
                                    {user.first_name?.[0]}
                                    {user.last_name?.[0]}
                                  </ProtectedAvatar>
                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                      variant="body2"
                                      fontWeight={600}
                                      sx={{ overflowWrap: "anywhere" }}
                                    >
                                      {user.first_name} {user.last_name}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {(userPermissions[user.id] || []).length}{" "}
                                      permisos asignados
                                    </Typography>
                                  </Box>
                                </ButtonBase>
                              </Tooltip>
                            ))}
                          </Box>
                        </Paper>
                      </Grid>

                      {/* Permisos con drag-and-drop */}
                      <Grid item xs={12} sm={8}>
                        <Paper
                          elevation={0}
                          sx={{
                            padding: 2,
                            minHeight: 320,
                            borderRadius: 3,
                            bgcolor: "background.paper",
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <Typography
                            variant="h6"
                            gutterBottom
                            fontWeight={700}
                          >
                            Permisos por Usuario
                          </Typography>
                          {selectedUserId !== undefined && (
                            <Box sx={{ mb: 1.5 }}>
                              <Chip
                                size="small"
                                color="secondary"
                                label={`Editando permisos de ${
                                  displayedUsers.find(
                                    (u) => u.id === selectedUserId,
                                  )?.first_name || "usuario"
                                }`}
                              />
                            </Box>
                          )}

                          {selectedUserId !== undefined ? (
                            <>
                              <DragDropContext
                                onDragEnd={(result: DropResult) => {
                                  const { source, destination } = result;

                                  if (
                                    !destination ||
                                    selectedUserId === undefined
                                  )
                                    return;

                                  const unique = (arr: string[]) =>
                                    Array.from(new Set(arr));
                                  const reorder = (
                                    list: string[],
                                    start: number,
                                    end: number,
                                  ) => {
                                    const next = [...list];
                                    const [moved] = next.splice(start, 1);
                                    next.splice(end, 0, moved);
                                    return next;
                                  };

                                  const assigned = unique(
                                    userPermissions[selectedUserId] || [],
                                  );
                                  const allPermissions = PERMISSIONS.map(
                                    (p) => p.code,
                                  );
                                  const available = unique(
                                    allPermissions.filter(
                                      (code) => !assigned.includes(code),
                                    ),
                                  );

                                  if (
                                    source.droppableId ===
                                    destination.droppableId
                                  ) {
                                    if (source.droppableId === "assigned") {
                                      const reorderedAssigned = reorder(
                                        assigned,
                                        source.index,
                                        destination.index,
                                      );
                                      setUserPermissions((prev) => ({
                                        ...prev,
                                        [selectedUserId]: reorderedAssigned,
                                      }));
                                    }
                                    return;
                                  }

                                  const isRemovingFromSelf =
                                    selectedUserId === user?.id &&
                                    source.droppableId === "assigned" &&
                                    destination.droppableId === "available";

                                  if (isRemovingFromSelf) return;

                                  if (
                                    source.droppableId === "available" &&
                                    destination.droppableId === "assigned"
                                  ) {
                                    const moved = available[source.index];
                                    if (!moved) return;

                                    const nextAssigned = [...assigned];
                                    nextAssigned.splice(
                                      destination.index,
                                      0,
                                      moved,
                                    );

                                    setUserPermissions((prev) => ({
                                      ...prev,
                                      [selectedUserId]: unique(nextAssigned),
                                    }));
                                    return;
                                  }

                                  if (
                                    source.droppableId === "assigned" &&
                                    destination.droppableId === "available"
                                  ) {
                                    const moved = assigned[source.index];
                                    if (!moved) return;

                                    const nextAssigned = assigned.filter(
                                      (code) => code !== moved,
                                    );
                                    setUserPermissions((prev) => ({
                                      ...prev,
                                      [selectedUserId]: nextAssigned,
                                    }));
                                  }
                                }}
                              >
                                <Grid
                                  container
                                  spacing={2}
                                  sx={{ height: "100%" }}
                                >
                                  <Grid
                                    item
                                    xs={12}
                                    md={5.5}
                                    sx={{
                                      height: "90%",
                                      display: "flex",
                                      flexDirection: "column",
                                    }}
                                  >
                                    <Typography
                                      variant="subtitle2"
                                      gutterBottom
                                    >
                                      Permisos disponibles
                                    </Typography>
                                    <Droppable droppableId="available">
                                      {(provided, snapshot) => (
                                        <Box
                                          ref={provided.innerRef}
                                          {...provided.droppableProps}
                                          sx={{
                                            flexGrow: 1,
                                            minHeight: 280,
                                            overflowY: "auto",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 1,
                                            p: 1,
                                            border: "1px dashed",
                                            borderColor: (theme) =>
                                              snapshot.isDraggingOver
                                                ? theme.palette.primary.main
                                                : theme.palette.divider,
                                            borderRadius: 2,
                                            bgcolor: (theme) =>
                                              snapshot.isDraggingOver
                                                ? theme.palette.action.hover
                                                : theme.palette.background
                                                    .default,
                                          }}
                                        >
                                          {PERMISSIONS.filter(
                                            (p) =>
                                              !(
                                                userPermissions[
                                                  selectedUserId
                                                ] || []
                                              ).includes(p.code),
                                          ).map((perm, index) => (
                                            <Draggable
                                              key={perm.code}
                                              draggableId={perm.code}
                                              index={index}
                                            >
                                              {(provided, snapshot) => (
                                                <Box
                                                  ref={provided.innerRef}
                                                  {...provided.draggableProps}
                                                  {...provided.dragHandleProps}
                                                  sx={{
                                                    padding: 1,
                                                    borderRadius: 2,
                                                    bgcolor: (theme) =>
                                                      snapshot.isDragging
                                                        ? theme.palette.primary
                                                            .light
                                                        : theme.palette.mode ===
                                                            "light"
                                                          ? "grey.100"
                                                          : "grey.800",
                                                    boxShadow:
                                                      snapshot.isDragging
                                                        ? 3
                                                        : 1,
                                                    cursor: "grab",
                                                    fontWeight: 500,
                                                    userSelect: "none",
                                                  }}
                                                >
                                                  {perm.label}
                                                </Box>
                                              )}
                                            </Draggable>
                                          ))}
                                          {provided.placeholder}
                                        </Box>
                                      )}
                                    </Droppable>
                                  </Grid>

                                  {/* Separador */}
                                  <Grid item xs={12} md={1}>
                                    <Box
                                      sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        height: { xs: "16px", md: "100%" },
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          background: (theme) =>
                                            theme.palette.mode === "light"
                                              ? "grey.200"
                                              : "grey.700",
                                          width: { xs: "100%", md: "10px" },
                                          height: { xs: "4px", md: "100%" },
                                          borderRadius: "999px",
                                        }}
                                      />
                                    </Box>
                                  </Grid>

                                  <Grid
                                    item
                                    xs={12}
                                    md={5.5}
                                    sx={{
                                      height: "90%",
                                      display: "flex",
                                      flexDirection: "column",
                                    }}
                                  >
                                    <Typography
                                      variant="subtitle2"
                                      gutterBottom
                                    >
                                      Permisos asignados
                                    </Typography>

                                    <Droppable droppableId="assigned">
                                      {(provided, snapshot) => (
                                        <Box
                                          ref={provided.innerRef}
                                          {...provided.droppableProps}
                                          sx={{
                                            flexGrow: 1,
                                            minHeight: 280,
                                            overflowY: "auto",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 1,
                                            p: 1,
                                            border: "1px dashed",
                                            borderColor: (theme) =>
                                              snapshot.isDraggingOver
                                                ? theme.palette.success.main
                                                : theme.palette.divider,
                                            borderRadius: 2,
                                            bgcolor: (theme) =>
                                              snapshot.isDraggingOver
                                                ? theme.palette.action.hover
                                                : theme.palette.background
                                                    .default,
                                          }}
                                        >
                                          {(
                                            userPermissions[selectedUserId] ||
                                            []
                                          ).map((permCode, index) => {
                                            const perm = PERMISSIONS.find(
                                              (p) => p.code === permCode,
                                            );
                                            return (
                                              <Draggable
                                                key={permCode}
                                                draggableId={permCode}
                                                index={index}
                                              >
                                                {(provided, snapshot) => (
                                                  <Box
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    sx={{
                                                      padding: 1,
                                                      borderRadius: 2,
                                                      bgcolor: (theme) =>
                                                        snapshot.isDragging
                                                          ? theme.palette
                                                              .success.light
                                                          : theme.palette
                                                                .mode ===
                                                              "light"
                                                            ? "white"
                                                            : "grey.900",
                                                      boxShadow:
                                                        snapshot.isDragging
                                                          ? 3
                                                          : 1,
                                                      cursor: "grab",
                                                      fontWeight: 500,
                                                      userSelect: "none",
                                                    }}
                                                  >
                                                    {perm?.label}
                                                  </Box>
                                                )}
                                              </Draggable>
                                            );
                                          })}
                                          {provided.placeholder}
                                        </Box>
                                      )}
                                    </Droppable>
                                  </Grid>
                                </Grid>
                              </DragDropContext>
                            </>
                          ) : (
                            <Alert
                              severity="info"
                              variant="outlined"
                              sx={{
                                mt: 2,
                                py: 2,
                                borderRadius: 2,
                                bgcolor: "action.hover",
                              }}
                            >
                              Seleccione un usuario para ver y editar sus
                              permisos.
                            </Alert>
                          )}
                        </Paper>
                      </Grid>
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </AppForm>
          );
        }}
      </Formik>

      <ModalImportGroup
        open={openGroupImport}
        onClose={() => setOpenGroupImport(false)}
        myGroups={myGroups}
        onImportGroup={handleImportGroup}
      />
    </Box>
  );
};

export default ProjectForm;
