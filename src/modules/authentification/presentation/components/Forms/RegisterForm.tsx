import { Button, TextField, Typography, InputAdornment } from "@mui/material";
import * as yup from "yup";
import { useFormik, FormikHelpers } from "formik";
import { useState, ChangeEvent } from "react";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { notify } from "@/core/ui/components/NotifyToast";
import { RegisterModel } from "@/modules/authentification/domain/models/RegisterModel";
import { useNavigate } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";
import { required ,email,confirmed, fileRequired } from "@/main/I18n/helpers/validationFormsTranslate";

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
    file: File | null
  ): Promise<void> => {
    try {
      const formData = new FormData();
      formData.append("first_name", values.first_name);
      formData.append("last_name", values.last_name);
      formData.append("email", values.email);
      formData.append("password", values.password);
      formData.append("re_password", values.re_password);
      if (file) formData.append("photo", file);

      await authentificationService.postRegister(formData);
      notify.success(t("register.success.registered"));
      navigate(`/activate/${encodeURIComponent(values.email)}`);
    } catch (error) {
      console.error("Error", error);
      notify.error(t("register.errors.general"));
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      setPhotoFile(file);
      formik.setFieldValue("photo", file);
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
    onSubmit: (
      values: RegisterModel,
      helpers: FormikHelpers<RegisterModel>
    ) => {
      handlePost(values, photoFile);
      helpers.setSubmitting(false);
    },
  });

  return (
    <form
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
          justifyContent: "space-between",
        }}
        startIcon={<PhotoCameraIcon />}
      >
        {photoFile ? photoFile.name : t("register.buttons.uploadPhoto")}
        <input
          type="file"
          hidden
          accept="image/*"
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
          fontSize: "16px",
          color: "white",
          boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
          "&:hover": {
            transform: "scale(1.02)",
            boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
          },
        }}
      >
        {t("register.buttons.submit")}
      </Button>
    </form>
  );
};

export default RegisterForm;
