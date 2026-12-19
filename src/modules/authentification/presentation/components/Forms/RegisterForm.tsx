import AppForm from "@/core/ui/components/AppForm";
import { Button, TextField, Typography, InputAdornment } from "@mui/material";
import * as yup from "yup";
import { useFormik, FormikHelpers } from "formik";
import { useState, ChangeEvent } from "react";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { notify } from "@/core/ui/components/NotifyToast";
import { RegisterModel } from "@/modules/authentification/domain/models/RegisterModel";
import { useNavigate } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";
import {
  required,
  email,
  confirmed,
  fileRequired,
} from "@/main/I18n/helpers/validationFormsTranslate";
import {
  IMAGE_FILE_ACCEPT,
  validateImageUpload,
} from "@/core/utils/imageUploadValidation";
import axios from "axios";

const RegisterForm = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const validationSchema = yup.object({
    first_name: required(t, "register.fields.firstName"),
    last_name: required(t, "register.fields.lastName"),
    email: email(t, "register.fields.email"),
    password: required(t, "register.fields.password"),
    re_password: confirmed(t, "register.fields.rePassword", "password"),
    photo: fileRequired(t, "register.fields.photo"),
  });

  const handlePost = async (
    values: RegisterModel,
    file: File | null,
  ): Promise<void> => {
    try {
      await authentificationService.postRegister({
        ...values,
        photo: file ?? undefined,
      });
      notify.success(t("register.success.registered"));
      navigate(`/activate/${encodeURIComponent(values.email)}`);
    } catch (error) {
      console.error("Error", error);
      const responseData = axios.isAxiosError(error)
        ? (error.response?.data as
            | {
                code?: string;
                error?: string;
                email?: string[];
              }
            | undefined)
        : undefined;
      const message =
        responseData?.code === "account_provider_conflict"
          ? t("register.errors.providerConflict")
          : responseData?.error ||
            responseData?.email?.[0] ||
            t("register.errors.general");
      notify.error(message);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      const validationError = validateImageUpload(file);
      event.target.value = "";
      if (validationError) {
        setPhotoFile(null);
        void formik.setFieldValue("photo", undefined, false);
        void formik.setFieldTouched("photo", true, false);
        formik.setFieldError("photo", validationError);
        return;
      }
      setPhotoFile(file);
      void formik.setFieldValue("photo", file, true);
      void formik.setFieldTouched("photo", true, false);
    }
  };

  const formik = useFormik<RegisterModel>({
    initialValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      re_password: "",
      photo: undefined,
    },
    validationSchema: validationSchema,
    onSubmit: async (
      values: RegisterModel,
      helpers: FormikHelpers<RegisterModel>,
    ) => {
      const validationError = photoFile ? validateImageUpload(photoFile) : null;
      if (validationError) {
        helpers.setFieldError("photo", validationError);
        await helpers.setFieldTouched("photo", true, false);
        helpers.setSubmitting(false);
        return;
      }
      await handlePost(values, photoFile);
      helpers.setSubmitting(false);
    },
  });

  return (
    <AppForm
      onSubmit={formik.handleSubmit}
      encType="multipart/form-data"
      noValidate
    >
      <TextField
        fullWidth
        label={t("register.fields.firstName")}
        name="first_name"
        margin="normal"
        value={formik.values.first_name}
        onChange={formik.handleChange}
        error={formik.touched.first_name && Boolean(formik.errors.first_name)}
        helperText={formik.touched.first_name && formik.errors.first_name}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2.5,
            "&:not(.Mui-error) fieldset": { borderColor: "divider" },
            "&:hover:not(.Mui-error) fieldset": { borderColor: "primary.main" },
            "&.Mui-focused:not(.Mui-error) fieldset": {
              borderColor: "primary.main",
            },
          },
          "& .MuiInputAdornment-root": { color: "text.secondary" },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonIcon />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        fullWidth
        label={t("register.fields.lastName")}
        name="last_name"
        margin="normal"
        value={formik.values.last_name}
        onChange={formik.handleChange}
        error={formik.touched.last_name && Boolean(formik.errors.last_name)}
        helperText={formik.touched.last_name && formik.errors.last_name}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2.5,
            "&:not(.Mui-error) fieldset": { borderColor: "divider" },
            "&:hover:not(.Mui-error) fieldset": { borderColor: "primary.main" },
            "&.Mui-focused:not(.Mui-error) fieldset": {
              borderColor: "primary.main",
            },
          },
          "& .MuiInputAdornment-root": { color: "text.secondary" },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonIcon />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        fullWidth
        label={t("register.fields.email")}
        name="email"
        margin="normal"
        value={formik.values.email}
        onChange={formik.handleChange}
        error={formik.touched.email && Boolean(formik.errors.email)}
        helperText={formik.touched.email && formik.errors.email}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2.5,
            "&:not(.Mui-error) fieldset": { borderColor: "divider" },
            "&:hover:not(.Mui-error) fieldset": { borderColor: "primary.main" },
            "&.Mui-focused:not(.Mui-error) fieldset": {
              borderColor: "primary.main",
            },
          },
          "& .MuiInputAdornment-root": { color: "text.secondary" },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <EmailIcon />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        fullWidth
        label={t("register.fields.password")}
        name="password"
        type="password"
        margin="normal"
        value={formik.values.password}
        onChange={formik.handleChange}
        error={formik.touched.password && Boolean(formik.errors.password)}
        helperText={formik.touched.password && formik.errors.password}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2.5,
            "&:not(.Mui-error) fieldset": { borderColor: "divider" },
            "&:hover:not(.Mui-error) fieldset": { borderColor: "primary.main" },
            "&.Mui-focused:not(.Mui-error) fieldset": {
              borderColor: "primary.main",
            },
          },
          "& .MuiInputAdornment-root": { color: "text.secondary" },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockIcon />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        fullWidth
        label={t("register.fields.rePassword")}
        name="re_password"
        type="password"
        margin="normal"
        value={formik.values.re_password}
        onChange={formik.handleChange}
        error={formik.touched.re_password && Boolean(formik.errors.re_password)}
        helperText={formik.touched.re_password && formik.errors.re_password}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2.5,
            "&:not(.Mui-error) fieldset": { borderColor: "divider" },
            "&:hover:not(.Mui-error) fieldset": { borderColor: "primary.main" },
            "&.Mui-focused:not(.Mui-error) fieldset": {
              borderColor: "primary.main",
            },
          },
          "& .MuiInputAdornment-root": { color: "text.secondary" },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockIcon />
            </InputAdornment>
          ),
        }}
      />

      <Button
        component="label"
        fullWidth
        variant="outlined"
        sx={{
          mb: 2,
          py: 1.5,
          borderRadius: 3,
          fontWeight: 600,
          display: "flex",
          justifyContent: "flex-start",
          textAlign: "left",
          overflowWrap: "anywhere",
          minWidth: 0,
          "& .MuiButton-startIcon": { flexShrink: 0 },
        }}
        startIcon={<PhotoCameraIcon />}
      >
        {photoFile ? photoFile.name : t("register.buttons.uploadPhoto")}
        <input
          type="file"
          hidden
          accept={IMAGE_FILE_ACCEPT}
          onChange={handleFileChange}
        />
      </Button>
      {formik.touched.photo && formik.errors.photo && (
        <Typography color="error" variant="body2" mb={2}>
          {formik.errors.photo as string}
        </Typography>
      )}

      <Button
        fullWidth
        variant="contained"
        color="primary"
        type="submit"
        sx={{
          borderRadius: 3,
          fontWeight: 600,
          fontSize: "15px",
          py: 1.5,
          textTransform: "none",
          color: "primary.contrastText",
          boxShadow: "0 4px 12px rgba(236,164,119,0.10)",
          "&:hover": {
            boxShadow: "0 6px 16px rgba(236,164,119,0.15)",
          },
        }}
      >
        {t("register.buttons.submit")}
      </Button>
    </AppForm>
  );
};

export default RegisterForm;
