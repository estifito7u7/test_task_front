import {
  Button,
  Typography,
  Box,
  Grid,
  FormControlLabel,
  Switch,
  IconButton,
  Divider,
  useTheme,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import evidenceService from "@/modules/projects/application/services/EvidencesService";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import { useDropzone } from "react-dropzone";
import filesService from "@/modules/projects/application/services/FilesService";
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";
import TextareaAutosize from "@mui/material/TextareaAutosize";

interface Props {
  task?: TaskModel;
  onRefresh: () => void;
  onClose: () => void;
  evidence?: EvidenceModel;
}

const MAX_FILE_SIZE_MB = 20;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "video/mp4",
];

const EvidenceForm = ({ onRefresh, onClose, task, evidence }: Props) => {
  const theme = useTheme();
  const [files, setFiles] = useState<File[]>([]);
  const [filesBack, setFilesBack] = useState<FilesModel[]>([]);
  const [evidenceForm, setEvidenceForm] = useState<EvidenceModel>({
    task: task?.id,
    comment: "",
    is_files: false,
  });

  const validationSchema = yup.object({
    comment: yup.string().required("El comentario es requerido"),
  });

  const uploadFiles = async (evidenceId: number) => {
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        notify.error(`${file.name} supera el tamaño permitido`);
        continue;
      }

      if (!ACCEPTED_TYPES.includes(file.type)) {
        notify.error(`${file.name} tiene un tipo no permitido`);
        continue;
      }

      const formData = new FormData();
      formData.append("evidence", evidenceId.toString());
      formData.append("file", file);

      try {
        await filesService.postFile(formData);
        notify.success(`${file.name} subido correctamente`);
      } catch (error) {
        console.error(error);
        notify.error(`Error al subir ${file.name}`);
      }
    }
  };

  const handlePost = async (prop: EvidenceModel) => {
    try {
      const res = await evidenceService.postEvidence(prop);
      notify.success("Se agregó correctamente");
      if (prop.is_files && files.length > 0) {
        await uploadFiles(res.id!);
      }
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
    onClose();
  };

  const handleDelete = async (file: FilesModel) => {
    try {
      await filesService.deleteFile(file.id!);
      notify.success("Archivo eliminado correctamente");
      getFiles();
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  const handlePut = async (prop: EvidenceModel) => {
    try {
      const res = await evidenceService.putEvidence(prop);
      notify.success("Se editó correctamente");

      if (prop.is_files && files.length > 0) {
        await uploadFiles(res.id!);
      }
    } catch (error) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  const formik = useFormik({
    initialValues: evidenceForm,
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      if (isEmptyObject(evidence)) {
        await handlePost(values);
      } else {
        await handlePut(values);
      }

      formik.resetForm();
      onRefresh();
      onClose();
    },
  });

  const onDrop = (acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    accept: ACCEPTED_TYPES.reduce(
      (acc, type) => {
        acc[type] = [];
        return acc;
      },
      {} as { [key: string]: string[] }
    ),
    maxSize: MAX_FILE_SIZE_MB * 1024 * 1024,
  });

  const getFiles = async () => {
    const files = await filesService.getFiles(evidence!.id!);
    setFilesBack(files.results);
  };

  useEffect(() => {
    if (!isEmptyObject(evidence)) {
      setEvidenceForm(evidence!);
    }
  }, [evidence]);

  useEffect(() => {
    if (!isEmptyObject(evidence) && formik.values.is_files) {
      getFiles();
    }
  }, [evidence, formik.values.is_files]);

  return (
    // <Paper
    //   elevation={4}
    //   sx={{
    //     p: 2,
    //     borderRadius: 3,
    //     width: "100%",
    //     maxWidth: "100%",
    //     mx: "auto",
        
    //   }}
    // >
      <form onSubmit={formik.handleSubmit}>
        <Typography
          variant="h5"
          mb={2}
          textAlign="center"
          fontWeight="bold"
          color="primary"
        >
          {isEmptyObject(evidence) ? "Agregar Evidencia" : "Editar Evidencia"}
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" mb={1}>
              Comentario
            </Typography>
            <TextareaAutosize
              minRows={4}
              name="comment"
              value={formik.values.comment}
              onChange={formik.handleChange}
              placeholder="Escribe tu comentario..."
              style={{
                width: "100%",
                borderRadius: 8,
                padding: "10px",
                border: `1px solid ${theme.palette.divider}`,
                fontFamily: "inherit",
                fontSize: "0.95rem",
               
              }}
            />
            {formik.touched.comment && formik.errors.comment && (
              <Typography color="error" variant="body2" mt={0.5}>
                {formik.errors.comment}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  name="is_files"
                  checked={formik.values.is_files}
                  onChange={formik.handleChange}
                  color="primary"
                />
              }
              label="¿Agregar archivos?"
            />
          </Grid>

          {formik.values.is_files && (
            <Grid item xs={12}>
              <Box
                {...getRootProps()}
                sx={{
                  border: "2px dashed",
                  borderColor: isDragActive
                    ? theme.palette.primary.main
                    : theme.palette.divider,
                  borderRadius: 2,
                  p: 3,
                  textAlign: "center",
                  transition: "all 0.2s ease",
                  backgroundColor: isDragActive
                    ? theme.palette.action.hover
                    : "transparent",
                  cursor: "pointer",
                }}
              >
                <input {...getInputProps()} />
                <UploadFileIcon
                  color={isDragActive ? "primary" : "action"}
                  sx={{ fontSize: 40, mb: 1 }}
                />
                <Typography variant="body1">
                  {isDragActive
                    ? "Suelta los archivos aquí..."
                    : "Arrastra o haz clic para subir archivos"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tamaño máximo: {MAX_FILE_SIZE_MB} MB
                </Typography>
              </Box>

              {files.length > 0 && (
                <Box mt={2}>
                  <Typography variant="subtitle1" mb={1}>
                    Archivos seleccionados
                  </Typography>
                  {files.map((file, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: `1px solid ${theme.palette.divider}`,
                        py: 1,
                      }}
                    >
                      <Typography variant="body2">{file.name}</Typography>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() =>
                          setFiles((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}
            </Grid>
          )}
        </Grid>

        {!isEmptyObject(evidence) && filesBack.length > 0 && (
          <Box mt={3}>
            <Divider sx={{ mb: 1 }} />
            <Typography variant="h6" mb={1}>
              Archivos existentes
            </Typography>
            {filesBack.map((file, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  py: 1,
                }}
              >
                <Typography variant="body2">{file.filename}</Typography>
                <IconButton
                  color="error"
                  size="small"
                  onClick={() => handleDelete(file)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}

        <Button
          fullWidth
          variant="contained"
          color="primary"
          type="submit"
          sx={{ mt: 3, borderRadius: 2, textTransform: "none", py: 1.2 }}
        >
          {isEmptyObject(evidence) ? "Agregar Evidencia" : "Guardar Cambios"}
        </Button>
      </form>
    // </Paper>
  );
};

export default EvidenceForm;

