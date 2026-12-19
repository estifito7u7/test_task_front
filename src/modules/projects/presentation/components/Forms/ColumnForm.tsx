import { appFormStyles } from "@/core/ui/components/appFormStyles";
import AppForm from "@/core/ui/components/AppForm";
import {
  Button,
  TextField,
  Typography,
  Box,
  Alert,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import columnService from "@/modules/projects/composition/columnService";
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
    name: yup
      .string()
      .trim()
      .required("El nombre es requerido")
      .test(
        "unique",
        "Ya existe una columna con ese nombre",
        (value) =>
          !project.columns?.some(
            (column) =>
              column.name?.trim().toLocaleLowerCase() ===
              value?.trim().toLocaleLowerCase(),
          ),
      ),
  });

  const handlePost = async (prop: ColumnModel) => {
    try {
      await columnService.postColumn({ ...prop, name: prop.name?.trim() });
      notify.success("Se agregó correctamente");
      return true;
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
      return false;
    }
  };

  const formik = useFormik({
    initialValues: columnForm,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      if (await handlePost(values)) {
        formik.resetForm();
        handleCloseAddColumn();
        handleRefreshData();
      }
    },
  });

  useEffect(() => {
    const columns = project.columns ?? [];
    const lastColumn = columns[columns.length - 1];
    setTranferTask((lastColumn?.tasks?.length ?? 0) > 0);
  }, [project.columns]);

  return (
    <Paper
      elevation={0}
      sx={(theme) => ({
        ...appFormStyles(theme),
        p: { xs: 2.5, sm: 3 },
        borderRadius: 3,

        width: 420,
        maxWidth: "calc(100vw - 32px)",
        bgcolor: "background.paper",
        boxShadow: "none",
      })}
    >
      <Box
        sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 2.5 }}
      >
        <Box
          sx={{
            width: 42,
            height: 42,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
            borderRadius: 2,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.09),
            color: "primary.main",
          }}
        >
          <AddCircleOutlineIcon sx={{ fontSize: 23 }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: ".14em",
              color: "text.secondary",
              lineHeight: 1.5,
            }}
          >
            ESTRUCTURA DEL TABLERO
          </Typography>
          <Typography variant="h5" sx={{ mt: 0.5 }}>
            Nueva columna
          </Typography>
        </Box>
        <Tooltip title="Cerrar">
          <IconButton
            size="small"
            aria-label="Cerrar formulario de nueva columna"
            onClick={handleCloseAddColumn}
            disabled={formik.isSubmitting}
            sx={{ color: "text.secondary", mt: -0.5, mr: -0.5 }}
          >
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      </Box>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontSize: 13, lineHeight: 1.65, mb: 3 }}
      >
        Añade una nueva etapa para organizar el avance de tu proyecto.
      </Typography>

      <AppForm onSubmit={formik.handleSubmit}>
        <TextField
          fullWidth
          label="Nombre de la columna"
          placeholder="Ej. En revisión"
          InputLabelProps={{ shrink: true }}
          autoFocus
          name="name"
          variant="outlined"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.name && Boolean(formik.errors.name)}
          helperText={
            formik.touched.name && formik.errors.name
              ? formik.errors.name
              : "Usa un nombre breve y fácil de identificar."
          }
          sx={{ mb: 2.5 }}
        />

        {tranferTask && (
          <Alert
            severity="info"
            variant="outlined"
            sx={{
              borderRadius: 2,
              fontSize: 12,
              lineHeight: 1.7,
              borderColor: (theme) => alpha(theme.palette.info.main, 0.25),
              bgcolor: (theme) => alpha(theme.palette.info.main, 0.045),
              color: "text.secondary",
              "& .MuiAlert-icon": { fontSize: 19 },
            }}
          >
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 650,
                color: "text.primary",
                mb: 0.5,
              }}
            >
              Transferencia de tareas
            </Typography>
            Las tareas de la última columna se moverán automáticamente a esta
            nueva etapa.
          </Alert>
        )}

        <Box className="nested-form-footer" sx={{ alignItems: "center" }}>
          <Button
            onClick={handleCloseAddColumn}
            disabled={formik.isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            Cancelar
          </Button>
          <Button
            disabled={formik.isSubmitting || !formik.values.name?.trim()}
            type="submit"
            variant="contained"
            sx={{
              py: 1,
              px: 2,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: "bold",
              color: "primary.contrastText",
            }}
          >
            {formik.isSubmitting ? "Agregando…" : "Agregar columna"}
          </Button>
        </Box>
      </AppForm>
    </Paper>
  );
};

export default ColumnForm;
