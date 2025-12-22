import {
  Button,
  TextField,
  Typography,
  Box,
  Alert,
  Paper,
  Divider,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import columnService from "@/modules/projects/application/services/ColumnsService";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";

interface Props {
  handleRefreshData: () => void;
  handleCloseAddColumn: () => void;
}

const ColumnForm = ({ handleRefreshData, handleCloseAddColumn }: Props) => {
  const project = useSelector((state: RootState) => state.project);
  const [tranferTask, setTranferTask] = useState(false);

  const [columnForm] = useState<ColumnModel>({
    project: project.id,
    name: "",
  });

  const validationSchema = yup.object({
    name: yup.string().required("El nombre es requerido"),
  });

  const handlePost = async (prop: ColumnModel) => {
    try {
      await columnService.postColumn(prop);
      notify.success("Se agregó correctamente");
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
    handleCloseAddColumn();
  };

  const formik = useFormik({
    initialValues: columnForm,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      await handlePost(values);
      formik.resetForm();
      handleRefreshData();
    },
  });

  useEffect(() => {
    if (project?.columns?.length > 0) {
      const lastColumn = project.columns[project.columns.length - 1];
      if (lastColumn.tasks?.length > 0) setTranferTask(true);
    }
  }, [project]);

  return (
   
      <Paper
        elevation={4}
        sx={{
          p: 3,
         
          width: "100%",
          maxWidth: 400,
          bgcolor: "background.paper",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0px 0px 15px rgba(255,255,255,0.1)"
              : "0px 0px 12px rgba(0,0,0,0.1)",
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
          <AddCircleOutlineIcon color="primary" sx={{ fontSize: 30, mr: 1 }} />
          <Typography variant="h5"  fontWeight={600}  color="primary">
            Nueva Columna
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <form onSubmit={formik.handleSubmit}>
          <TextField
            fullWidth
            label="Nombre de la columna"
            name="name"
            variant="outlined"
            value={formik.values.name}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
        
                     sx={{ "& .MuiInputBase-root": { borderRadius: 2 } ,mb:2 }}
          />

          {tranferTask && (
            <Alert
              severity="info"
              variant="outlined"
              sx={{
                mb: 3,
                borderRadius: 2,
                fontSize: 14,
              }}
            >
              Al crear esta columna, todas las tareas de la última columna se
              transferirán a la nueva columna.
            </Alert>
          )}

          <Button
            fullWidth
            type="submit"
            variant="contained"
            sx={{
              py: 1.2,
              borderRadius: 3,
              textTransform: "none",
              fontWeight: "bold",
              fontSize: 16,
              color:"text,primary",
              transition: "all 0.2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
              },
            }}
          >
            Agregar columna
          </Button>
        </form>
      </Paper>
 
  );
};

export default ColumnForm;
