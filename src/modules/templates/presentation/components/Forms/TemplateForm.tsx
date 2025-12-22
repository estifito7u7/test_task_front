import { Button, TextField, Typography, Box, Grid } from "@mui/material";
import * as yup from "yup";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { notify } from "@/core/ui/components/NotifyToast";
import { TemplateModel } from "@/modules/templates/domain/models/TemplateModel";
import templatesService from "@/modules/templates/application/services/TemplatesService";

interface Column {
  id: string;
  name: string;
}

interface Props {
  handleCloseModal: () => void;
  kanbanColumns: Column[];
  template: TemplateModel | null;
  onRefresh: () => void;
}

const TemplateForm = ({ handleCloseModal, kanbanColumns, template, onRefresh }: Props) => {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);

  const [templateForm] = useState<TemplateModel>({
    name: "",
    description: "",
    image: "",
    columns: [],
  });

  const validationSchema = yup.object({
    name: yup.string().required(t("templates.form.validation.nameRequired")),
    description: yup.string().required(t("templates.form.validation.descriptionRequired")),
  });

  const convertTemplateToFormData = ({ name, description, image }: TemplateModel): FormData => {
    const formData = new FormData();
    formData.append("name", name!.trim());
    formData.append("description", description?.trim() || "");
    image instanceof File && formData.append("image", image);
    kanbanColumns?.forEach((col: Column, i: number) => {
      if (col.name) formData.append(`columns[${i}]`, col.name.trim());
    });
    return formData;
  };

  const handlePost = async (prop: TemplateModel) => {
    try {
      const formData = convertTemplateToFormData(prop);
      await templatesService.postTemplate(formData);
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
      const formData = convertTemplateToFormData(prop);
      await templatesService.putTemplate(prop.id!, formData);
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
    event: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const file = event.currentTarget.files?.[0];
    if (file) {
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
      if (!template) {
        handlePost(values);
      } else {
        handlePut(values);
      }
    },
  });

  useEffect(() => {
    if (template) {
      formik.setValues(template);
      setPreview((template.image as string | null) || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template]);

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
          {template ? t("templates.form.title.edit") : t("templates.form.title.add")}
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t("templates.form.fields.name")}
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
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
              error={formik.touched.description && Boolean(formik.errors.description)}
              helperText={formik.touched.description && formik.errors.description}
              sx={{ "& .MuiInputBase-root": { borderRadius: 2 } }}
            />
          </Grid>

          <Grid item xs={12} sx={{ textAlign: "center" }}>
            <input
              accept="image/*"
              style={{ display: "none" }}
              id="image-upload"
              type="file"
              onChange={(e) => handleImageChange(e, formik.setFieldValue)}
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
                  "&:hover": { bgcolor: "primary.light", color: "white" },
                }}
              >
                {t("templates.form.fields.image")}
              </Button>
            </label>

            {preview && (
              <Box
                mt={2}
                sx={{
                  display: "inline-block",
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid",
                  borderColor: "divider",
                  boxShadow: 2,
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
                  src={preview}
                  alt="Preview"
                  sx={{
                    display: "block",
                    width: "100%",
                    height: 220,
                    objectFit: "cover",
                  }}
                />
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              type="submit"
              sx={{
                mt: 2,
                py: 1.5,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: 16,
                textTransform: "none",
                boxShadow: 3,
                "&:hover": { boxShadow: 6 },
              }}
            >
              {template ? t("templates.form.buttons.submitUpdate") : t("templates.form.buttons.submitAdd")}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default TemplateForm;
