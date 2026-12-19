import { taskNestedFormSx } from "./taskNestedFormStyles";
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
import { useCallback, useEffect, useState } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { EvidenceModel } from "@/modules/projects/domain/models/EvidenceModel";
import { TaskModel } from "@/modules/projects/domain/models/TaskModel";
import evidenceService from "@/modules/projects/composition/evidenceService";
import { isEmptyObject } from "@/core/utils/EmptyObject";
import { useDropzone } from "react-dropzone";
import filesService from "@/modules/projects/composition/filesService";
import { FilesModel } from "@/modules/projects/domain/models/FilesModel";
import TextField from "@mui/material/TextField";
import { MAX_IMAGE_UPLOAD_BYTES } from "@/core/utils/imageUploadValidation";

interface Props {
  task?: TaskModel;
  onRefresh: () => void;
  onClose: () => void;
  evidence?: EvidenceModel;
}

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ACCEPTED_EXTENSIONS = new Set([
  ...IMAGE_EXTENSIONS,
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".mp4",
  ".avi",
  ".mov",
]);
const EVIDENCE_FILE_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
  "video/mp4": [".mp4"],
  "video/x-msvideo": [".avi"],
  "video/quicktime": [".mov"],
};

const getExtension = (filename: string) => {
  const dotIndex = filename.lastIndexOf(".");
  return dotIndex >= 0 ? filename.slice(dotIndex).toLowerCase() : "";
};

const validateEvidenceFile = (file: File): string | null => {
  const extension = getExtension(file.name);
  if (!ACCEPTED_EXTENSIONS.has(extension)) {
    return `${file.name}: el tipo de archivo no está permitido.`;
  }

  if (IMAGE_EXTENSIONS.has(extension)) {
    if (file.type && !IMAGE_MIME_TYPES.has(file.type)) {
      return `${file.name}: selecciona una imagen JPG, PNG o WEBP.`;
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      return `${file.name}: la imagen no puede superar los 5 MiB.`;
    }
    return null;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `${file.name}: el archivo no puede superar los 15 MB.`;
  }

  return null;
};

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
      const validationError = validateEvidenceFile(file);
      if (validationError) {
        notify.error(validationError);
        continue;
      }

      try {
        await filesService.postFile({ evidenceId, file });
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
    const validFiles = acceptedFiles.filter((file) => {
      const validationError = validateEvidenceFile(file);
      if (validationError) notify.error(validationError);
      return !validationError;
    });
    if (validFiles.length) setFiles((prev) => [...prev, ...validFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => {
      rejections.forEach(({ file, errors }) => {
        const validationError = validateEvidenceFile(file);
        notify.error(
          validationError ||
            (errors[0]?.code === "file-too-large"
              ? `${file.name}: el archivo no puede superar los 15 MB.`
              : `${file.name}: el tipo de archivo no está permitido.`),
        );
      });
    },
    multiple: true,
    accept: EVIDENCE_FILE_ACCEPT,
    maxSize: MAX_FILE_SIZE_BYTES,
    validator: (file) => {
      const validationError = validateEvidenceFile(file);
      return validationError
        ? { code: "file-invalid", message: validationError }
        : null;
    },
  });

  const getFiles = useCallback(async () => {
    if (!evidence?.id) return;
    const response = await filesService.getFiles(evidence.id);
    const normalized = Array.isArray(response)
      ? response
      : ((response as unknown as { results?: FilesModel[] }).results ?? []);
    setFilesBack(normalized);
  }, [evidence?.id]);

  useEffect(() => {
    if (!isEmptyObject(evidence)) {
      setEvidenceForm(evidence!);
    }
  }, [evidence]);

  useEffect(() => {
    if (!isEmptyObject(evidence) && formik.values.is_files) {
      getFiles();
    }
  }, [evidence, formik.values.is_files, getFiles]);

  return (
    <Box component="form" onSubmit={formik.handleSubmit} sx={taskNestedFormSx}>
      <Typography className="nested-form-eyebrow">
        RESPALDO DE LA TAREA
      </Typography>
      <Typography
        variant="h5"
        className="nested-form-title"
        mb={2}
        textAlign="center"
        fontWeight="bold"
        color="primary"
      >
        {isEmptyObject(evidence) ? "Agregar Evidencia" : "Editar Evidencia"}
      </Typography>

      <Typography className="nested-form-description">
        Describe el avance y adjunta los archivos que respaldan tu trabajo.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="subtitle1" mb={1}>
            Comentario
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            name="comment"
            value={formik.values.comment}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Describe tu evidencia…"
            error={formik.touched.comment && Boolean(formik.errors.comment)}
            helperText={formik.touched.comment && formik.errors.comment}
            inputProps={{ "aria-label": "Comentario de la evidencia" }}
          />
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
                border: "1px dashed",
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
                sx={{ fontSize: 32, mb: 1 }}
              />
              <Typography variant="body2">
                {isDragActive
                  ? "Suelta los archivos aquí..."
                  : "Arrastra o haz clic para subir archivos"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Imágenes JPG, PNG o WEBP: 5 MiB. Otros archivos:{" "}
                {MAX_FILE_SIZE_MB} MB.
              </Typography>
            </Box>

            {files.length > 0 && (
              <Box mt={2}>
                <Typography variant="subtitle1" mb={1}>
                  Archivos seleccionados
                </Typography>
                {files.map((file, index) => (
                  <Box
                    className="nested-file-row"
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
                        setFiles((prev) => prev.filter((_, i) => i !== index))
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
              className="nested-file-row"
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

      <Box className="nested-form-footer">
        <Button
          onClick={onClose}
          disabled={formik.isSubmitting}
          sx={{ color: "text.secondary" }}
        >
          Cancelar
        </Button>
        <Button
          disabled={formik.isSubmitting}
          variant="contained"
          color="primary"
          type="submit"
          sx={{ borderRadius: 2, textTransform: "none", py: 1.2 }}
        >
          {isEmptyObject(evidence) ? "Agregar Evidencia" : "Guardar Cambios"}
        </Button>
      </Box>
    </Box>
  );
};

export default EvidenceForm;
