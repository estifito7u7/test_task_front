import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import {
  Box,
  Button,
  Chip,
  FormHelperText,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";
import AppForm from "../../../../../core/ui/components/AppForm";
import { notify } from "../../../../../core/ui/components/NotifyToast";
import templatesService from "../../../composition/templatesService";
import type {
  TemplateColumn,
  TemplateModel,
} from "../../../domain/models/TemplateModel";
import type { TemplateInput } from "../../../domain/models/TemplateInput";
import {
  IMAGE_FILE_ACCEPT,
  validateImageUpload,
} from "@/core/utils/imageUploadValidation";

interface Props {
  handleCloseModal: () => void;
  kanbanColumns: TemplateColumn[];
  template: TemplateModel | null;
  onRefresh: () => void;
}

const TemplateForm = ({
  handleCloseModal,
  kanbanColumns,
  template,
  onRefresh,
}: Props) => {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const storedImage = useProtectedImage(
    typeof template?.image === "string" ? template.image : null,
  );
  const imagePreview = preview ?? storedImage;

  const [templateForm] = useState<TemplateModel>({
    name: "",
    description: "",
    image: "",
    columns: [],
  });

  const validationSchema = yup.object({
    name: yup.string().required(t("templates.form.validation.nameRequired")),
    description: yup
      .string()
      .required(t("templates.form.validation.descriptionRequired")),
  });

  const toTemplateInput = ({
    name,
    description,
    image,
  }: TemplateModel): TemplateInput => {
    return {
      name: name?.trim() ?? "",
      description: description?.trim() ?? "",
      image: image instanceof File ? image : undefined,
      columns: kanbanColumns
        .filter((col) => col.name)
        .map((col) => col.name!.trim()),
    };
  };

  const handlePost = async (prop: TemplateModel) => {
    try {
      await templatesService.postTemplate(toTemplateInput(prop));
      notify.success(t("templates.form.notifications.successAdd"));
    } catch (error) {
      console.error("Error", error);
      notify.error(t("templates.form.notifications.errorAdd"));
    } finally {
      handleCloseModal();
      onRefresh();
    }
  };

  const handlePut = async (prop: TemplateModel) => {
    try {
      await templatesService.putTemplate(prop.id!, toTemplateInput(prop));
      notify.success(t("templates.form.notifications.successUpdate"));
    } catch (error) {
      console.error("Error", error);
      notify.error(t("templates.form.notifications.errorUpdate"));
    } finally {
      handleCloseModal();
      onRefresh();
    }
  };

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: File) => void,
  ) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) {
      const validationError = validateImageUpload(file);
      if (validationError) {
        setImageError(validationError);
        return;
      }
      setImageError("");
      setFieldValue("image", file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const formik = useFormik({
    initialValues: templateForm,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      if (values.image instanceof File) {
        const validationError = validateImageUpload(values.image);
        if (validationError) {
          setImageError(validationError);
          return;
        }
      }
      if (!template) {
        handlePost(values);
      } else {
        handlePut(values);
      }
    },
  });
  const { setValues } = formik;

  useEffect(() => {
    if (!template) return;

    void setValues(template);
  }, [template, setValues]);

  return (
    <Box
      sx={{
        width: "100%",
        "& .MuiInputBase-root": { fontSize: 14 },
        "& .MuiInputLabel-root": { fontSize: 14 },
      }}
    >
      <AppForm onSubmit={formik.handleSubmit}>
        <Typography
          variant="overline"
          sx={{
            fontSize: 10,
            letterSpacing: ".15em",
            color: "primary.main",
            fontWeight: 700,
          }}
        >
          {t("templates.form.eyebrow")}
        </Typography>
        <Typography
          variant="h5"
          mb={1}
          textAlign="left"
          fontWeight={700}
          sx={{ letterSpacing: "-.03em", mt: 0.5 }}
        >
          {template
            ? t("templates.form.title.edit")
            : t("templates.form.title.add")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t("templates.form.description")}
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 0.75,
            mb: 3,
            p: 1.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "background.default",
            maxHeight: 100,
            overflowY: "auto",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ width: "100%" }}
          >
            {t("templates.form.boardStages", { count: kanbanColumns.length })}
          </Typography>
          {kanbanColumns.map((column) => (
            <Chip
              key={column.id}
              size="small"
              label={column.name}
              sx={{
                fontSize: 11,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            />
          ))}
          {!kanbanColumns.length && (
            <Typography variant="caption" color="text.secondary">
              {t("templates.form.noColumns")}
            </Typography>
          )}
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t("templates.form.fields.name")}
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              sx={{ "& .MuiInputBase-root": { borderRadius: 2 } }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t("templates.form.fields.description")}
              name="description"
              multiline
              minRows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.description && Boolean(formik.errors.description)
              }
              helperText={
                formik.touched.description && formik.errors.description
              }
              sx={{ "& .MuiInputBase-root": { borderRadius: 2 } }}
            />
          </Grid>

          <Grid item xs={12} sx={{ textAlign: "center" }}>
            <Button
              component="label"
              fullWidth
              variant="outlined"
              startIcon={<ImageOutlinedIcon />}
              sx={{
                borderStyle: "dashed",
                borderColor: "divider",
                borderRadius: 2,
                minHeight: 66,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
                color: "text.secondary",
                "&:hover": {
                  borderStyle: "dashed",
                  borderColor: "primary.main",
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                },
              }}
            >
              {t("templates.form.fields.image")}
              <input
                accept={IMAGE_FILE_ACCEPT}
                style={{
                  position: "absolute",
                  width: 1,
                  height: 1,
                  padding: 0,
                  overflow: "hidden",
                  clipPath: "inset(50%)",
                }}
                id="template-image-upload"
                type="file"
                aria-describedby={
                  imageError ? "template-image-error" : undefined
                }
                onChange={(e) => handleImageChange(e, formik.setFieldValue)}
              />
            </Button>

            {imageError && (
              <FormHelperText id="template-image-error" error sx={{ mt: 1 }}>
                {imageError}
              </FormHelperText>
            )}

            {imagePreview && (
              <Box
                mt={2}
                sx={{
                  display: "inline-block",
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid",
                  borderColor: "divider",
                  boxShadow: "none",
                  width: "100%",
                  maxWidth: 350,
                }}
              >
                <Typography
                  variant="caption"
                  display="block"
                  textAlign="center"
                  sx={{ bgcolor: "background.default", py: 0.5 }}
                >
                  {t("templates.form.fields.preview")}
                </Typography>
                <Box
                  component="img"
                  src={imagePreview}
                  alt={t("templates.form.fields.preview")}
                  sx={{
                    display: "block",
                    width: "100%",
                    height: 150,
                    objectFit: "cover",
                  }}
                />
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                justifyContent: "flex-end",
                borderTop: "1px solid",
                borderColor: "divider",
                pt: 2,
                mt: 1,
              }}
            >
              <Button
                onClick={handleCloseModal}
                sx={{ color: "text.secondary" }}
              >
                {t("templates.form.buttons.cancel")}
              </Button>
              <Button
                variant="contained"
                color="primary"
                type="submit"
                sx={{
                  py: 1,
                  borderRadius: 2,
                  fontWeight: 600,
                  fontSize: 14,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { boxShadow: "none" },
                }}
              >
                {template
                  ? t("templates.form.buttons.submitUpdate")
                  : t("templates.form.buttons.submitAdd")}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </AppForm>
    </Box>
  );
};

export default TemplateForm;
