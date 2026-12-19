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
  Avatar,
  useTheme,
  Alert,
  Tooltip,
  IconButton,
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
import { useEffect, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import projectService from "@/modules/projects/application/services/ProjectService";
import { notify } from "@/core/ui/components/NotifyToast";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import usersService from "@/modules/projects/application/services/UsersService";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import MultiInputGroup from "@/core/ui/components/MultiInputTag";
import { t } from "i18next";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import tagsService from "@/modules/projects/application/services/TagsService";
import templatesService from "@/modules/templates/application/services/TemplatesService";
import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Http from "@/core/api/Http";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { convertToBase64 } from "@/core/utils/convertToBase64";
import { urlToBase64 } from "@/core/utils/coverttoUrlBase64";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SaveIcon from "@mui/icons-material/Save";
import { GroupModel } from "@/modules/projects/domain/models/GroupModel";
import ModalImportGroup from "../Modal/ModalImportGroup";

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
  const { user } = useSelector((state: RootState) => state.auth);
  const title = isEmptyObject(project) ? "Crear Proyecto" : "Editar Proyecto";
  const [showPermissionsGrid, setShowPermissionsGrid] = useState(false);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [templates, setTemplates] = useState<TemplateModel[]>([]);
  const [tags, setTags] = useState<TagModel[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserModel[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<UserModel[]>([]);
  const [generatedCode] = useState(generateCode());
  const [selectedUserId, setSelectedUserId] = useState<number>();
  const [activeBUtton, setActiveButon] = useState<boolean>(true);

  const [openGroupImport, setOpenGroupImport] = useState(false);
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
        setTags(tags.results);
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

  const fetchInvitedUsers = async (code: string) => {
    try {
      const invited = await Http.get(
        "http://127.0.0.1:8000/api/projects/invitations/",
        { params: { code } },
      );

      setInvitedUsers(invited.data.users);
    } catch {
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
      await projectService.postProject(values);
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
      permissions_input: selectedUsers.map((user) => ({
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

  // 👉 Para proyecto nuevo: asignar permisos al usuario actual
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
    if (!generatedCode) return;

    const ws = new WebSocket(
      `ws://127.0.0.1:8000/ws/invitations/${generatedCode}/`,
    );

    ws.onopen = () => {
      console.log("🔌 Conectado al WebSocket de invitaciones");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 Mensaje recibido:", data);

        if (data.type === "invitation_update") {
          // 👉 Cuando llegue una actualización, recargar los usuarios invitados
          fetchInvitedUsers(generatedCode);
        }
      } catch (err) {
        console.error("❌ Error procesando mensaje WS:", err);
      }
    };

    ws.onerror = (error) => {
      console.error("⚠️ Error en WebSocket:", error);
    };

    ws.onclose = () => {
      console.log("❌ WebSocket cerrado");
    };

    return () => {
      ws.close();
    };
  }, [generatedCode]);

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
                  const matchedUsers = users.filter((u) =>
                    project.assign?.includes(u.id),
                  );

                  if (project.photo) {
                    const base64 = await urlToBase64(project.photo!);
                    formik.setFieldValue("photo", base64);
                  }

                  setSelectedUsers(matchedUsers);
                  formik.setFieldValue("tags", tags);
                } catch (error) {
                  console.error("Error convirtiendo URL a base64:", error);
                }
              };

              loadPhotoBase64();

              setSelectedUsers(matchedUsers);
              formik.setFieldValue("tags", tags);
            } else {
              if (user && users.length > 0) {
                const current = users.find((u) => u.id === user.id);
                if (
                  current &&
                  !selectedUsers.some((u) => u.id === current.id)
                ) {
                  setSelectedUsers([current]);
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
              const now = dayjs().toISOString();
              formik.setFieldValue("start_date", now);
            }
          }, [formik.values.start_date]);
          useEffect(() => {
            if (isEmptyObject(project)) {
              if (!Array.isArray(invitedUsers)) return;
              setSelectedUsers((prevSelected) => {
                const combined = [...prevSelected];
                invitedUsers.forEach((invUser) => {
                  if (!combined.some((u) => u.id === invUser.id)) {
                    combined.push(invUser);
                  }
                });
                formik.setFieldValue(
                  "assign",
                  combined.map((u) => u.id),
                );
                return combined;
              });
            }
          }, [invitedUsers]);

          useEffect(() => {
            formik.setFieldValue(
              "assign",
              selectedUsers.map((u) => u.id),
            );
          }, [selectedUsers]);
          const handleFileChange = async (
            event: React.ChangeEvent<HTMLInputElement>,
          ) => {
            if (event.target.files && event.target.files.length > 0) {
              const file = event.target.files[0];

              try {
                const fileBase64 = await convertToBase64(file);
                formik.setFieldValue("photo", fileBase64);
              } catch (error) {
                console.error("Error al convertir a base64:", error);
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
            <form onSubmit={formik.handleSubmit}>
              <Typography
                variant="h5"
                mb={3}
                textAlign="center"
                fontWeight={600}
                color="primary"
              >
                {title}
              </Typography>
              <Divider />
              <Grid container spacing={2} mt={2}>
                {/* Izquierda: campos principales */}
                <Grid item xs={showPermissionsGrid ? 6 : 12}>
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
                      {selectedUsers.length > 0 && (
                        <Box mt={2}>
                          <Typography fontWeight="bold">
                            Usuarios seleccionados
                          </Typography>
                          {[...selectedUsers]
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
                                  option.id !== user!.id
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

                    <Grid item xs={12}>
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

                    <Grid item xs={12}>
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
                            label="Templates"
                            disabled={project.active == false}
                          />
                        )}
                        sx={{ width: "100%" }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateTimePicker
                          disabled={project.active == false}
                          sx={{ width: "100%" }}
                          format="DD-MM-YYYY HH:mm"
                          label="Fecha de Inicio"
                          value={
                            formik.values.start_date
                              ? dayjs(formik.values.start_date)
                              : null
                          }
                          minDateTime={dayjs()}
                          onChange={(date) =>
                            formik.setFieldValue(
                              "start_date",
                              date?.toISOString() || "",
                            )
                          }
                        />
                      </LocalizationProvider>
                    </Grid>

                    <Grid item xs={12}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateTimePicker
                          sx={{ width: "100%" }}
                          format="DD-MM-YYYY HH:mm"
                          label="Fecha de Terminación"
                          value={
                            formik.values.end_date
                              ? dayjs(formik.values.end_date)
                              : null
                          }
                          minDateTime={
                            formik.values.start_date
                              ? dayjs(formik.values.start_date)
                              : dayjs()
                          }
                          onChange={(date) =>
                            formik.setFieldValue(
                              "end_date",
                              date?.toISOString() || "",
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
                        accept="image/*"
                        style={{ display: "none" }}
                        id="image-upload"
                        type="file"
                        onChange={handleFileChange}
                      />
                      <label htmlFor="image-upload">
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
                    </Grid>

                    <Grid item xs={12}>
                      <Button
                        disabled={project.active === false}
                        type="button"
                        variant="contained"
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
                        disabled={activeBUtton === false}
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        startIcon={<SaveIcon />}
                        sx={{ textTransform: "none", py: 1.5 }}
                      >
                        {title}
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
                <Divider />
                {/* <Divider orientation="vertical"  /> */}

                {/* Derecha: Usuarios asignados y permisos a la par */}
                {showPermissionsGrid && (
                  <Grid item xs={12} md={6}>
                    <Grid container spacing={2} height="100%">
                      <Grid item xs={12} sm={4} sx={{ height: "100%" }}>
                        <Paper
                          elevation={3}
                          sx={{
                            padding: 2,
                            height: "100%",
                            borderRadius: 3,
                            bgcolor: "background.paper",
                            border: "1px solid",
                            borderColor: "divider",
                            textAlign: "center",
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
                              label={`${selectedUsers.length} usuario(s)`}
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
                              alignItems: "center",
                              gap: 1,
                              p: 0.5,

                              "&::-webkit-scrollbar": { width: 6 },
                              "&::-webkit-scrollbar-thumb": {
                                backgroundColor: "rgba(100, 100, 100, 0.35)",
                                borderRadius: 3,
                              },
                            }}
                          >
                            {selectedUsers.map((user) => (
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
                                <Box
                                  onClick={() => handleUserClick(user.id)}
                                  sx={{
                                    width: 54,
                                    height: 54,
                                    mx: "auto",
                                    borderRadius: "50%",
                                    p: 0.4,
                                    border: "2px solid",
                                    borderColor:
                                      selectedUserId === user.id
                                        ? "primary.main"
                                        : "transparent",
                                    bgcolor:
                                      selectedUserId === user.id
                                        ? "primary.50"
                                        : "transparent",
                                    cursor: "pointer",
                                    transition: "all .2s ease",
                                    "&:hover": {
                                      transform: "translateY(-1px)",
                                      borderColor: "primary.light",
                                    },
                                  }}
                                >
                                  <Avatar
                                    src={user.photo}
                                    sx={{
                                      width: "100%",
                                      height: "100%",
                                      bgcolor: (theme) =>
                                        theme.palette.mode === "light"
                                          ? theme.palette.primary.main
                                          : theme.palette.primary.dark,
                                    }}
                                  >
                                    {user.first_name?.[0]}
                                    {user.last_name?.[0]}
                                  </Avatar>
                                </Box>
                              </Tooltip>
                            ))}
                          </Box>
                        </Paper>
                      </Grid>

                      {/* Permisos con drag-and-drop */}
                      <Grid item xs={12} sm={8}>
                        <Paper
                          elevation={3}
                          sx={{
                            padding: 2,
                            height: "100%",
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
                                  selectedUsers.find(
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
                            <Alert severity="info" variant="outlined">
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
            </form>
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
