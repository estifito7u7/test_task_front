import AppForm from "@/core/ui/components/AppForm";
import { taskNestedFormSx } from "./taskNestedFormStyles";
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
import usersService from "@/modules/projects/composition/usersService";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers";
import tasksService from "@/modules/projects/composition/tasksService";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import tagsService from "@/modules/projects/composition/tagsService";
import { TagModel } from "@/modules/projects/domain/models/TagModel";
import { taskRuleError } from "../../utils/taskRules";
import { COSTA_RICA_TIMEZONE, dayjsInCostaRica } from "@/core/utils/dateTime";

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
  const [selectedDependencies, setSelectedDependencies] = useState<TaskModel[]>(
    [],
  );
  const [users, setUsers] = useState<UserModel[]>([]);
  const [tags, setTags] = useState<TagModel[]>([]);
  const [activeButton, setActiveButton] = useState<boolean>(true);
  // Roles y estados
  const isAssigned = user?.id != null && objUpdate.assign?.includes(user.id);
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
    name: yup.string().trim().required("El nombre es requerido"),
    description: yup.string().trim().required("La descripción es requerida"),
  });

  const handleOptionClickTag = (tag: TagModel) => {
    setSelectedTags((prev) =>
      prev.some((u) => u.id === tag.id)
        ? prev.filter((u) => u.id !== tag.id)
        : [...prev, tag],
    );
  };

  const handleOptionClickUser = (user: UserModel) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user],
    );
  };

  const handleOptionClickDependency = (dependencyTask: TaskModel) => {
    setSelectedDependencies((prev) =>
      prev.some((t) => t.id === dependencyTask.id)
        ? prev.filter((t) => t.id !== dependencyTask.id)
        : [...prev, dependencyTask],
    );
  };

  const availableTasksForDependencies =
    project.columns
      ?.flatMap((column) => column.tasks || [])
      .filter((task) => task.id !== objUpdate.id) || [];

  const dependencyBlockers = selectedDependencies.filter(
    (dependency) => dependency.status !== "Completed",
  );
  const projectMaxDateTime = project.end_date
    ? /^\d{4}-\d{2}-\d{2}$/.test(project.end_date)
      ? dayjsInCostaRica(project.end_date).endOf("day")
      : dayjsInCostaRica(project.end_date)
    : undefined;

  useEffect(() => {
    formik.setFieldValue(
      "tags",
      selectedTags.map((tag) => tag.id),
    );
    formik.setFieldValue(
      "assign",
      selectedUsers.map((user) => user.id),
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
            status: "Created",
            end_date: "",
            start_date: "",
            column: project.columns![0].id!,
            tags: [],
            project: project.id,
            in_charge_id: user?.id,
            progress: 0,
            duration: 1,
            parent: null,
            dependencies: [],
          }),
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values: TaskModel) => {
      if (
        isCreate ||
        values.status !== objUpdate.status ||
        values.column !== objUpdate.column
      ) {
        const columns = project.columns ?? [];
        const index = columns.findIndex(
          (column) => String(column.id) === String(values.column),
        );
        const expected =
          index === 0
            ? "Created"
            : index === columns.length - 1
              ? "Completed"
              : "In_Progress";
        if (index < 0 || values.status !== expected) {
          notify.error("El estado de la tarea debe corresponder a su columna.");
          return;
        }
      }
      const allTasks =
        project.columns?.flatMap((column) => column.tasks ?? []) ?? [];
      const ruleError = taskRuleError(
        values,
        allTasks,
        project.start_date,
        project.end_date,
      );
      if (ruleError) {
        notify.error(ruleError);
        return;
      }
      const submitData = { ...values };
      submitData.name = values.name?.trim();
      submitData.description = values.description?.trim();

      if (!isCreate) {
        // En modo EDICIÓN → eliminamos campos que NO deben cambiarse
        delete submitData.in_charge_id; // ← clave
        delete submitData.in_charge; // si viene como objeto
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
    },
  });

  useEffect(() => {
    if (!isCreate) {
      const matchedUsers = users.filter((u) =>
        objUpdate.assign?.includes(u.id!),
      );
      const matchedTags = tags.filter((t) => objUpdate.tags?.includes(t.id!));
      const matchedDependencies = availableTasksForDependencies.filter((t) =>
        objUpdate.dependencies?.includes(t.id!),
      );
      setSelectedUsers(matchedUsers);
      setSelectedTags(matchedTags);
      setSelectedDependencies(matchedDependencies);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objUpdate, users, tags, project.columns]);

  useEffect(() => {
    if (!formik.values.start_date) {
      const now = dayjs().tz(COSTA_RICA_TIMEZONE);
      const projectStart = project.start_date
        ? dayjsInCostaRica(project.start_date)
        : dayjs("");
      const projectEnd = project.end_date
        ? dayjsInCostaRica(project.end_date)
        : dayjs("");

      const defaultDate =
        projectStart.isValid() &&
        projectEnd.isValid() &&
        now.isBefore(projectEnd) &&
        now.isAfter(projectStart)
          ? now
          : projectStart.isValid()
            ? projectStart
            : now;

      formik.setFieldValue("start_date", defaultDate.toISOString());
    }
    // Formik supplies a stable setter; depending on the whole formik object would repeat this effect on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        JSON.stringify(formik.values.dependencies) !==
          JSON.stringify(objUpdate.dependencies) ||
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
      .then(setTags)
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
    <Box sx={taskNestedFormSx}>
      <AppForm onSubmit={formik.handleSubmit}>
        <Typography className="nested-form-eyebrow">
          ORGANIZACIÓN DEL TRABAJO
        </Typography>
        <Typography
          variant="h5"
          className="nested-form-title"
          mb={3}
          textAlign="center"
          fontWeight={600}
          color="primary"
        >
          {isCreate ? "Crear tarea" : "Editar tarea"}
        </Typography>

        <Typography className="nested-form-description">
          Define los detalles, responsables y fechas de esta tarea.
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
                        u.id === user?.id && project.assign!.includes(u.id!),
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
            <TextField
              select
              label="Estado"
              name="status"
              fullWidth
              disabled={!isFieldEnabled("status")}
              value={formik.values.status}
              onChange={(e) => {
                const newStatus = e.target.value;
                formik.handleChange(e);
                const cols = project.columns!;
                const currIdx = cols.findIndex(
                  (c) => c.id === formik.values.column,
                );
                if (newStatus === "Created" && currIdx > 0)
                  formik.setFieldValue("column", cols[0].id);
                else if (
                  newStatus === "In_Progress" &&
                  cols.length > 2 &&
                  (currIdx === 0 || currIdx === cols.length - 1)
                ) {
                  formik.setFieldValue(
                    "column",
                    cols[currIdx === 0 ? 1 : cols.length - 2].id,
                  );
                } else if (
                  newStatus === "Completed" &&
                  currIdx < cols.length - 1
                ) {
                  formik.setFieldValue("column", cols[cols.length - 1].id);
                }
              }}
              error={formik.touched.status && Boolean(formik.errors.status)}
              helperText={formik.touched.status && formik.errors.status}
            >
              {[
                { value: "Created", label: "Creado" },
                { value: "In_Progress", label: "En progreso" },
                { value: "Completed", label: "Completado" },
              ].map((opt) => {
                const isComp = opt.value === "Completed";
                const isPenult =
                  project.columns!.length > 1 &&
                  formik.values.column ===
                    project.columns![project.columns!.length - 2].id;
                const hasDependencyBlockers = dependencyBlockers.length > 0;
                const disabled =
                  (isCreate && opt.value !== "Created") ||
                  (opt.value === "In_Progress" &&
                    project.columns!.length < 3) ||
                  (isComp && (!isPenult || hasDependencyBlockers));
                return (
                  <MenuItem
                    key={opt.value}
                    value={opt.value}
                    disabled={disabled}
                  >
                    {opt.label}
                    {isComp &&
                      !isPenult &&
                      project.columns!.length > 1 &&
                      ` (solo en ${project.columns![project.columns!.length - 2].name})`}
                    {isComp &&
                      hasDependencyBlockers &&
                      " (dependencias pendientes)"}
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
                  label="Etiquetas"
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
                <li
                  {...props}
                  onClick={() => handleOptionClickDependency(option)}
                >
                  <Checkbox
                    icon={icon}
                    checkedIcon={checkedIcon}
                    checked={selectedDependencies.some(
                      (task) => task.id === option.id,
                    )}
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
            <TextField
              select
              label="Columna"
              name="column"
              fullWidth
              disabled={!isFieldEnabled("column")}
              value={formik.values.column}
              onChange={(e) => {
                const newId = e.target.value;
                const cols = project.columns!;
                const currIdx = cols.findIndex(
                  (c) => c.id === formik.values.column,
                );
                const newIdx = cols.findIndex((c) => c.id === newId);
                const valid =
                  newIdx === currIdx ||
                  newIdx === currIdx + 1 ||
                  newIdx === currIdx - 1 ||
                  (formik.values.status === "Completed" &&
                    newIdx === cols.length - 1);
                if (valid) {
                  formik.handleChange(e);
                  if (newIdx === 0 && formik.values.status !== "Created")
                    formik.setFieldValue("status", "Created");
                  else if (
                    newIdx > 0 &&
                    newIdx < cols.length - 1 &&
                    formik.values.status === "Created"
                  )
                    formik.setFieldValue("status", "In_Progress");
                }
              }}
              error={formik.touched.column && Boolean(formik.errors.column)}
              helperText={formik.touched.column && formik.errors.column}
            >
              {project.columns!.map((col, i) => {
                const currIdx = project.columns!.findIndex(
                  (c) => c.id === formik.values.column,
                );
                const status = formik.values.status;
                const disabled =
                  (status === "Created" && i !== 0) ||
                  (status === "In_Progress" &&
                    (i < currIdx - 1 ||
                      i > currIdx + 1 ||
                      i === project.columns!.length - 1)) ||
                  (status === "Completed" &&
                    i !== currIdx &&
                    i !== project.columns!.length - 1) ||
                  (isCreate && i !== 0);
                return (
                  <MenuItem key={col.id} value={col.id} disabled={disabled}>
                    {col.name}
                    {status === "In_Progress" &&
                      i === currIdx + 1 &&
                      " → siguiente"}
                    {status === "In_Progress" &&
                      i === currIdx - 1 &&
                      " ← anterior"}
                    {status === "Completed" &&
                      i === project.columns!.length - 2 &&
                      " → Done"}
                  </MenuItem>
                );
              })}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Fecha de Inicio"
                timezone={COSTA_RICA_TIMEZONE}
                value={dayjsInCostaRica(formik.values.start_date)}
                onChange={(date) =>
                  formik.setFieldValue(
                    "start_date",
                    date?.tz(COSTA_RICA_TIMEZONE).toISOString() || "",
                  )
                }
                disabled={!isFieldEnabled("start_date")}
                minDateTime={
                  project.start_date
                    ? dayjsInCostaRica(project.start_date)
                    : undefined
                }
                maxDateTime={projectMaxDateTime}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Fecha de Terminación"
                timezone={COSTA_RICA_TIMEZONE}
                value={
                  formik.values.end_date
                    ? dayjsInCostaRica(formik.values.end_date)
                    : null
                }
                onChange={(date) =>
                  formik.setFieldValue(
                    "end_date",
                    date?.tz(COSTA_RICA_TIMEZONE).toISOString() || "",
                  )
                }
                disabled={!isFieldEnabled("end_date")}
                minDateTime={
                  formik.values.start_date
                    ? dayjsInCostaRica(formik.values.start_date)
                    : project.start_date
                      ? dayjsInCostaRica(project.start_date)
                      : undefined
                }
                maxDateTime={projectMaxDateTime}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>

        <Box className="nested-form-footer">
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
            disabled={!activeButton || formik.isSubmitting}
          >
            {isCreate ? "Agregar Tarea" : "Guardar Cambios"}
          </Button>
        </Box>
      </AppForm>
    </Box>
  );
};

export default TaskForm;
