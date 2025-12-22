import { useState } from "react";
import {
  Typography,
  TextField,
  Button,
  CircularProgress,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff, LockReset } from "@mui/icons-material";
import { useFormik } from "formik";
import * as yup from "yup";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";
import { required } from "@/main/I18n/helpers/validationFormsTranslate";

interface Props {
  uid: string;
  token: string;
  onSuccess: () => void;
}

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const ResetPasswordConfirmForm = ({ uid, token, onSuccess }: Props) => {
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");


  const validationSchema = yup.object({
    password: yup
      .string()
      .matches(passwordPattern, t("resetPassword.messages.patternError"))
      .concat(required(t, "resetPassword.fields.password")),
  });

  const formik = useFormik({
    initialValues: { password: "" },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      setMessage("");

      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
        const response = await authentificationService.postPasswordResetConfirm(
          API_URL,
          token,
          uid,
          values.password
        );
        if (response.status === 200) {
          setMessage(t("resetPassword.messages.success"));
          onSuccess();
        }
      } catch (err: any) {
        setMessage(
          err.response?.data?.error || t("resetPassword.messages.error")
        );
      } finally {
        setLoading(false);
      }
    },
  });

  const handleTogglePassword = () => setShowPassword(!showPassword);

  return (
    <form onSubmit={formik.handleSubmit}>
      <TextField
        fullWidth
        type={showPassword ? "text" : "password"}
        label={t("resetPassword.fields.password")}
        {...formik.getFieldProps("password")}
        margin="normal"
        required
        error={formik.touched.password && Boolean(formik.errors.password)}
        helperText={formik.touched.password && formik.errors.password}
        sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockReset />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={handleTogglePassword} edge="end">
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Button
        fullWidth
        variant="contained"
        color="primary"
        type="submit"
        disabled={loading}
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
        {loading ? <CircularProgress size={24} color="inherit" /> : t("resetPassword.buttons.submit")}
      </Button>

      {message && (
        <Typography mt={2} textAlign="center" color="primary">
          {message}
        </Typography>
      )}
    </form>
  );
};

export default ResetPasswordConfirmForm;
