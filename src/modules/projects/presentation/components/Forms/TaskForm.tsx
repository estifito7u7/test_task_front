import {
  Button,
  TextField,
  Typography,
  Box,
  MenuItem,
  Grid,
  Autocomplete,
  Checkbox,
  Alert,
} from "@mui/material";
import dayjs from "dayjs";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import usersService from "@/modules/projects/application/services/UsersService";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers";
import tasksService from "@/modules/projects/application/services/TasksService";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import tagsService from "@/modules/projects/application/services/TagsService";
import { TagModel } from "@/modules/projects/domain/models/TagModel";

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

interface Props {
  handleRefreshData: () => void;
  handleCloseModal: () => void;
  objUpdate: TaskModel;
}

const TaskForm = ({
  handleRefreshData,
  handleCloseModal,
  objUpdate,
}: Props) => {
  const project = useSelector((state: RootState) => state.project);
  const user = useSelector((state: RootState) => state.auth.user);

  const [selectedTags, setSelectedTags] = useState<TagModel[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserModel[]>([]);
  const [selectedDependencies, setSelectedDependencies] = useState<TaskModel[]>([]);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [tags, setTags] = useState<TagModel[]>([]);
  const [activeButton, setActiveButton] = useState<boolean>(true);
  // Roles y estados
  const isAssigned = objUpdate.assign?.includes(user!.id);
  const isInCharge = objUpdate.in_charge?.id === user?.id;
  const isActive = objUpdate.active === true;
  const isCreate = isEmptyObject(objUpdate);

  // Derivados
  const isCreator = isInCharge;
  const isCreatorAssigned = isCreator && isAssigned;
  const isCreatorNotAssigned = isCreator && !isAssigned;
  const isAssignedNotCreator = isAssigned && !isCreator;

  // Permisos
  const canEditAll = isCreate || (isActive && isCreatorAssigned); // todo
  const canEditCreatorExceptStatusColumn = isActive && isCreatorNotAssigned; // todo menos status y columna
  const canEditAssignedLimited = isActive && isAssignedNotCreator; // solo status, tags y columna
  const canEditEndDateOnly = !isActive && isCreator; // tarea inactiva y creador puede solo end_date

  const canView =
    isCreate ||
    canEditAll ||
    canEditCreatorExceptStatusColumn ||
    canEditAssignedLimited ||
    canEditEndDateOnly;

  const isFieldEnabled = (field: string) => {
    if (canEditAll) return true;
    if (canEditCreatorExceptStatusColumn) {
      if (field === "status" || field === "column") return false;
      return true;
    }
    if (canEditAssignedLimited) {
      return ["status", "tags", "column"].includes(field);
    }
    if (canEditEndDateOnly) {
      return field === "end_date";
    }
    return false;
  };

  const validationSchema = yup.object({
    name: yup.string().required("El nombre es requerido"),
    description: yup.string().required("La descripción es requerida"),
  });

  const handleOptionClickTag = (tag: TagModel) => {
    setSelectedTags((prev) =>
      prev.some((u) => u.id === tag.id)
        ? prev.filter((u) => u.id !== tag.id)
        : [...prev, tag]
    );
  };

  const handleOptionClickUser = (user: UserModel) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user]
    );
  };

  const handleOptionClickDependency = (dependencyTask: TaskModel) => {
    setSelectedDependencies((prev) =>
      prev.some((t) => t.id === dependencyTask.id)
        ? prev.filter((t) => t.id !== dependencyTask.id)
        : [...prev, dependencyTask]
    );
  };

  const availableTasksForDependencies = project.columns
    ?.flatMap((column) => column.tasks || [])
    .filter((task) => task.id !== objUpdate.id) || [];

  const dependencyBlockers = selectedDependencies.filter(
    (dependency) => dependency.status !== "Completed",
  );

  useEffect(() => {
    formik.setFieldValue(
      "tags",
      selectedTags.map((tag) => tag.id)
    );
    formik.setFieldValue(
      "assign",
      selectedUsers.map((user) => user.id)
    );
    formik.setFieldValue(
      "dependencies",
      selectedDependencies.map((task) => task.id),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTags, selectedUsers, selectedDependencies]);

  const formik = useFormik({
    initialValues: {
      ...(!isCreate
        ? { ...objUpdate, in_charge_id: objUpdate.in_charge_id ?? user?.id }
        : {
            name: "",
            description: "",
            assign: [],
            priority: "",
            status: "",
            end_date: "",
            start_date: "",
            column: project.columns![0].id!,
            tags: [],
            project: project.id,
            in_charge_id: user?.id,
            progress:0,
            duration:1,
            parent:null,
            dependencies: [],
          }),
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values: TaskModel) => {
   const submitData = { ...values };

  if (!isCreate) {
    // En modo EDICIÓN → eliminamos campos que NO deben cambiarse
    delete submitData.in_charge_id;     // ← clave
    delete submitData.in_charge;        // si viene como objeto
    // Opcional: también podrías proteger otros campos sensibles
    // delete submitData.project;
  }

  // Opcional: limpiar campos vacíos o no deseados
  if (!submitData.end_date) delete submitData.end_date;
  if (!submitData.start_date) delete submitData.start_date;

  try {
    if (isCreate) {
      await tasksService.postTask(submitData);
      notify.success("Se agregó correctamente");
    } else {
      await tasksService.putTask(submitData);
      notify.success("Se editó correctamente");
    }
    handleRefreshData();
    handleCloseModal();
  } catch (error) {
    notify.error(`${error}`);
  }
}
  });

  useEffect(() => {
    if (!isCreate) {
      const matchedUsers = users.filter((u) =>
        objUpdate.assign?.includes(u.id!)
      );
      const matchedTags = tags.filter((t) => objUpdate.tags?.includes(t.id!));
      const matchedDependencies = availableTasksForDependencies.filter((t) =>
        objUpdate.dependencies?.includes(t.id!)
      );
      setSelectedUsers(matchedUsers);
      setSelectedTags(matchedTags);
      setSelectedDependencies(matchedDependencies);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objUpdate, users, tags, project.columns]);

  useEffect(() => {
    if (!formik.values.start_date) {
      const now = dayjs();
      const projectStart = dayjs(project.start_date);
      const projectEnd = dayjs(project.end_date);

      const defaultDate =
        now.isBefore(projectEnd) && now.isAfter(projectStart)
          ? now
          : projectStart;

      formik.setFieldValue("start_date", defaultDate.toISOString());
    }
  }, [formik.values.start_date, project.start_date, project.end_date]);

  useEffect(() => {
    if (isCreate) return;
    if (objUpdate.active === false) {
      setActiveButton(formik.values.end_date !== objUpdate.end_date);
    } else {
      // Para el resto de casos, habilitar si hay cambios
      const changed =
        formik.values.name !== objUpdate.name ||
        formik.values.description !== objUpdate.description ||
        formik.values.status !== objUpdate.status ||
        formik.values.priority !== objUpdate.priority ||
        formik.values.column !== objUpdate.column ||
        JSON.stringify(formik.values.assign) !==
          JSON.stringify(objUpdate.assign) ||
        JSON.stringify(formik.values.tags) !== JSON.stringify(objUpdate.tags) ||
        JSON.stringify(formik.values.dependencies) !== JSON.stringify(objUpdate.dependencies) ||
        formik.values.start_date !== objUpdate.start_date ||
        formik.values.end_date !== objUpdate.end_date;

      setActiveButton(changed);
    }
  }, [formik.values, objUpdate, isCreate]);

  useEffect(() => {
    // Cargar usuarios y tags
    usersService
      .getUsers()
      .then(setUsers)
      .catch(() => notify.error("Error cargando usuarios"));
    tagsService
      .getTags(project.id!)
      .then((res) => setTags(res.results))
      .catch(() => notify.error("Error cargando tags"));
  }, [project.id]);

  if (!canView) {
    return (
      <Box p={3}>
        <Alert severity="error">
          No tienes permiso para ver o editar esta tarea.
        </Alert>
        <Box display="flex" justifyContent="center" mt={2}>
          <Button variant="contained" onClick={handleCloseModal}>
            Cerrar
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%" }}>
      <form onSubmit={formik.handleSubmit}>
        <Typography
          variant="h5"
          mb={3}
          textAlign="center"
          fontWeight={600}
          color="primary"
        >
          {isCreate ? "Crear tarea" : "Editar tarea"}
        </Typography>

        {objUpdate.active === false && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            La tarea está inactiva. Solo puedes cambiar la fecha final.
          </Alert>
        )}

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              label="Nombre"
              name="name"
              fullWidth
              disabled={!isFieldEnabled("name")}
              value={formik.values.name}
              onChange={formik.handleChange}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Descripción"
              name="description"
              fullWidth
              disabled={!isFieldEnabled("description")}
              value={formik.values.description}
              onChange={formik.handleChange}
              error={
                formik.touched.description && Boolean(formik.errors.description)
              }
              helperText={
                formik.touched.description && formik.errors.description
              }
            />
          </Grid>

          <Grid item xs={12}>
            <Autocomplete
              multiple
              options={
                user?.id === project.in_charge?.id
                  ? users.filter((u) => project.assign!.includes(u.id!))
                  : users.filter(
                      (u) =>
                        u.id === user?.id && project.assign!.includes(u.id!)
                    )
              }
              getOptionLabel={(option) =>
                `${option.first_name} ${option.last_name}`
              }
              value={selectedUsers}
              disableCloseOnSelect
              disabled={!isFieldEnabled("assign")}
              renderOption={(props, option) => (
                <li {...props} onClick={() => handleOptionClickUser(option)}>
                  <Checkbox
                    icon={icon}
                    checkedIcon={checkedIcon}
                    checked={selectedUsers.some((u) => u.id === option.id)}
                  />
                  {option.first_name} {option.last_name}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Asignar"
                  error={formik.touched.assign && Boolean(formik.errors.assign)}
                  helperText={formik.touched.assign && formik.errors.assign}
                />
              )}
              renderTags={() => null}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              select
              label="Prioridad"
              name="priority"
              fullWidth
              disabled={!isFieldEnabled("priority")}
              value={formik.values.priority}
              onChange={formik.handleChange}
              error={formik.touched.priority && Boolean(formik.errors.priority)}
              helperText={formik.touched.priority && formik.errors.priority}
            >
              <MenuItem value="High">Alta</MenuItem>
              <MenuItem value="Medium">Media</MenuItem>
              <MenuItem value="Low">Baja</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12}>
            <TextField select label="Status" name="status" fullWidth
    disabled={!isFieldEnabled("status")}
    value={formik.values.status}
    onChange={(e) => {
      const newStatus = e.target.value;
      formik.handleChange(e);
      const cols = project.columns!;
      const currIdx = cols.findIndex(c => c.id === formik.values.column);
      if (newStatus === "Created" && currIdx > 0) formik.setFieldValue("column", cols[0].id);
      else if (newStatus === "In_Progress" && currIdx === 0) formik.setFieldValue("column", cols[1].id);
      else if (newStatus === "Completed" && currIdx < cols.length - 1) {
        formik.setFieldValue("column", cols[cols.length - 2].id);
        setTimeout(() => formik.setFieldValue("column", cols[cols.length - 1].id), 800);
      }
    }}
    error={formik.touched.status && Boolean(formik.errors.status)}
    helperText={formik.touched.status && formik.errors.status}>
    {[
      { value: "Created", label: "Creado" },
      { value: "In_Progress", label: "En progreso" },
      { value: "Completed", label: "Completado" },
    ].map(opt => {
      const isComp = opt.value === "Completed";
      const isPenult = formik.values.column === project.columns![project.columns!.length - 2].id;
      const hasDependencyBlockers = dependencyBlockers.length > 0;
      const disabled =
        (isCreate && opt.value !== "Created") ||
        (isComp && (!isPenult || hasDependencyBlockers));
      return (
        <MenuItem key={opt.value} value={opt.value} disabled={disabled}>
          {opt.label}
          {isComp && !isPenult && ` (solo en ${project.columns![project.columns!.length - 2].name})`}
          {isComp && hasDependencyBlockers && " (dependencias pendientes)"}
          {isComp && isPenult && " → Done"}
        </MenuItem>
      );
    })}
  </TextField>
          </Grid>

          <Grid item xs={12}>
            <Autocomplete
              multiple
              options={tags}
              getOptionLabel={(option) => option.name!}
              value={selectedTags}
              disableCloseOnSelect
              disabled={!isFieldEnabled("tags")}
              renderOption={(props, option) => (
                <li
                  {...props}
                  onClick={() => handleOptionClickTag(option)}
                  style={{ background: option.color, opacity: 0.7 }}
                >
                  <Checkbox
                    icon={icon}
                    checkedIcon={checkedIcon}
                    checked={selectedTags.some((u) => u.id === option.id)}
                  />
                  {option.name}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tags"
                  error={formik.touched.tags && Boolean(formik.errors.tags)}
                  helperText={formik.touched.tags && formik.errors.tags}
                />
              )}
              renderTags={() => null}
            />
          </Grid>

          <Grid item xs={12}>
            <Autocomplete
              multiple
              options={availableTasksForDependencies}
              getOptionLabel={(option) => option.name || `Tarea #${option.id}`}
              value={selectedDependencies}
              disableCloseOnSelect
              disabled={!isFieldEnabled("assign")}
              renderOption={(props, option) => (
                <li {...props} onClick={() => handleOptionClickDependency(option)}>
                  <Checkbox
                    icon={icon}
                    checkedIcon={checkedIcon}
                    checked={selectedDependencies.some((task) => task.id === option.id)}
                  />
                  {option.name}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Relaciones / Dependencias"
                  helperText="Selecciona tareas que deben completarse antes de esta"
                />
              )}
              renderTags={() => null}
            />
          </Grid>

          <Grid item xs={12}>
           <TextField select label="Columna" name="column" fullWidth
    disabled={!isFieldEnabled("column")}
    value={formik.values.column}
    onChange={(e) => {
      const newId = e.target.value;
      const cols = project.columns!;
      const currIdx = cols.findIndex(c => c.id === formik.values.column);
      const newIdx = cols.findIndex(c => c.id === newId);
      const valid = newIdx === currIdx || newIdx === currIdx + 1 || newIdx === currIdx - 1 || 
        (formik.values.status === "Completed" && newIdx === cols.length - 1);
      if (valid) {
        formik.handleChange(e);
        if (newIdx === 0 && formik.values.status !== "Created") formik.setFieldValue("status", "Created");
        else if (newIdx > 0 && newIdx < cols.length - 1 && formik.values.status === "Created") 
          formik.setFieldValue("status", "In_Progress");
      }
    }}
    error={formik.touched.column && Boolean(formik.errors.column)}
    helperText={formik.touched.column && formik.errors.column}>
    {project.columns!.map((col, i) => {
      const currIdx = project.columns!.findIndex(c => c.id === formik.values.column);
      const status = formik.values.status;
      const disabled = 
        (status === "Created" && i !== 0) ||
        (status === "In_Progress" && (i < currIdx - 1 || i > currIdx + 1 || i === project.columns!.length - 1)) ||
        (status === "Completed" && i !== currIdx && i !== project.columns!.length - 1) ||
        (isCreate && i !== 0);
      return (
        <MenuItem key={col.id} value={col.id} disabled={disabled}>
          {col.name}
          {status === "In_Progress" && i === currIdx + 1 && " → siguiente"}
          {status === "In_Progress" && i === currIdx - 1 && " ← anterior"}
          {status === "Completed" && i === project.columns!.length - 2 && " → Done"}
        </MenuItem>
      );
    })}
  </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Fecha de Inicio"
                value={
                 
                     dayjs(formik.values.start_date)
                    
                }
                onChange={(date) =>
                  formik.setFieldValue("start_date", date?.toISOString() || "")
                }
                disabled={!isFieldEnabled("start_date")}
                minDateTime={dayjs(project.start_date)}
                maxDateTime={dayjs(project.end_date)}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Fecha de Terminación"
                value={
                  formik.values.end_date ? dayjs(formik.values.end_date) : null
                }
                onChange={(date) =>
                  formik.setFieldValue("end_date", date?.toISOString() || "")
                }
                disabled={!isFieldEnabled("end_date")}
                minDateTime={
                  formik.values.start_date
                    ? dayjs(formik.values.start_date)
                    : dayjs(project.start_date)
                }
                maxDateTime={dayjs(project.end_date)}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>

        <Box mt={3} display="flex" justifyContent="center" gap={2}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleCloseModal}
          >
            Cerrar
          </Button>

          <Button
            variant="contained"
            color="primary"
            type="submit"
            disabled={!activeButton}
          >
            {isCreate ? "Agregar Tarea" : "Guardar Cambios"}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default TaskForm;
