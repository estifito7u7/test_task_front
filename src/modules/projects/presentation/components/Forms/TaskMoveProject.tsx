import AppForm from "@/core/ui/components/AppForm";
import { taskNestedFormSx } from "./taskNestedFormStyles";
import {
  Button,
  TextField,
  Typography,
  Box,
  MenuItem,
  Grid,
} from "@mui/material";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { TaskMoveProjectModel } from "@/modules/projects/domain/models/TaskMoveProjectModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import projectService from "@/modules/projects/composition/projectService";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import tasksService from "@/modules/projects/composition/tasksService";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { COSTA_RICA_TIMEZONE, dayjsInCostaRica } from "@/core/utils/dateTime";

interface Props {
  handleRefreshData: () => void;
  task: TaskModel;
  onClose: () => void;
}

const TaskMoveProject = ({ handleRefreshData, task, onClose }: Props) => {
  const project = useSelector((state: RootState) => state.project);
  const user = useSelector((state: RootState) => state.auth.user);
  const [projects, setProjects] = useState<ProjectModel[]>([]);
  const [taskMoveForm] = useState<TaskMoveProjectModel>({
    project: "",
    column: "",
  });
  dayjs.extend(isSameOrBefore);

  const assignedProjects = projects.filter((p) => {
    const isNotCurrent = p.id !== project.id;
    const isAssigned = p.assign?.includes(user!.id);
    const isEndDateValid =
      !task.end_date ||
      dayjsInCostaRica(task.end_date).isSameOrBefore(
        p.end_date
          ? dayjsInCostaRica(p.end_date)
          : dayjs().tz(COSTA_RICA_TIMEZONE),
      );

    return isNotCurrent && isAssigned && isEndDateValid;
  });

  const validationSchema = yup.object({});

  const handlePost = async (prop: TaskMoveProjectModel) => {
    try {
      await tasksService.postMoveTaskProject(task.id!, prop);
      notify.success("Se agregó correctamente");
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  const formik = useFormik({
    initialValues: taskMoveForm,
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      await handlePost(values);
      formik.resetForm();
      handleRefreshData();
      onClose();
    },
  });

  const getProjects = async () => {
    try {
      const projects = await projectService.getProjects();
      setProjects(projects.results);
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  useEffect(() => {
    getProjects();
  }, []);

  useEffect(() => {
    console.log(assignedProjects);
  }, [assignedProjects]);

  return (
    <Box sx={taskNestedFormSx}>
      <AppForm onSubmit={formik.handleSubmit}>
        <Typography className="nested-form-eyebrow">
          DESTINO DE LA TAREA
        </Typography>
        <Typography className="nested-form-title" variant="h5">
          Mover tarea
        </Typography>

        <Typography className="nested-form-description">
          Elige el proyecto y la columna de destino para esta tarea.
        </Typography>
        <Grid
          container
          spacing={2}
          sx={{
            width: "100%",
            flexGrow: 1,
            "& > *": {
              flexBasis: "100%",
            },
          }}
        >
          {assignedProjects.length ? (
            <>
              <Grid item xs={12} sm={12} md={12}>
                <TextField
                  select
                  label={"Proyectos"}
                  name="project"
                  color="primary"
                  fullWidth
                  variant="outlined"
                  value={formik.values.project}
                  onChange={formik.handleChange}
                  error={
                    formik.touched.project && Boolean(formik.errors.project)
                  }
                  helperText={
                    formik.touched.project &&
                    formik.getFieldMeta("project").error
                  }
                >
                  {assignedProjects
                    .filter((project) => project.assign?.includes(user!.id))
                    .filter((option) => option.id !== project.id)
                    .map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {`${option.name}`}
                      </MenuItem>
                    ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={12} md={12}>
                <TextField
                  select
                  label="Columnas"
                  name="column"
                  color="primary"
                  fullWidth
                  variant="outlined"
                  value={formik.values.column}
                  onChange={formik.handleChange}
                  error={formik.touched.column && Boolean(formik.errors.column)}
                  helperText={
                    formik.touched.column && formik.getFieldMeta("column").error
                  }
                >
                  {assignedProjects
                    .filter((project) => project.assign?.includes(user!.id))
                    .find((p) => p.id === formik.values.project)
                    ?.columns?.map((column, index) => (
                      <MenuItem
                        key={column.id}
                        value={column.id}
                        disabled={index !== 0}
                      >
                        {column.name}
                      </MenuItem>
                    ))}
                </TextField>
              </Grid>
            </>
          ) : (
            <Grid item xs={12} sm={12} md={12}>
              No hay proyectos
            </Grid>
          )}
        </Grid>

        <Box className="nested-form-footer">
          <Button onClick={onClose} sx={{ color: "text.secondary" }}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            sx={{ py: 1 }}
          >
            Mover tarea
          </Button>
        </Box>
      </AppForm>
    </Box>
  );
};

export default TaskMoveProject;
