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
import projectService from "@/modules/projects/application/services/ProjectService";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import tasksService from "@/modules/projects/application/services/TasksService";
import dayjs from "dayjs";
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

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
    !task.end_date || dayjs(task.end_date).isSameOrBefore(dayjs(p.end_date));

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
  console.log(assignedProjects)
  }, [assignedProjects])
  

  return (
    <Box sx={{ p: 2, minWidth: 250 }}>
      <form onSubmit={formik.handleSubmit}>
        <Typography variant="h5" mb={2} textAlign="center">
          Agregar Columna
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

        <Button
          fullWidth
          variant="contained"
          color="primary"
          type="submit"
          sx={{ mt: 3 }}
        >
          Mover tarea
        </Button>
      </form>
    </Box>
  );
};

export default TaskMoveProject;
