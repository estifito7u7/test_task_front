import AppForm from "@/core/ui/components/AppForm";
import { useState } from "react";
import {
  TextField,
  Button,
  CircularProgress,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";
import { Visibility, VisibilityOff, LockOutlined } from "@mui/icons-material";
import axios from "axios";
import { useFormik } from "formik";
import * as yup from "yup";
import authentificationService from "@/modules/authentification/composition/authentificationService";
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
        await authentificationService.postPasswordResetConfirm(
          API_URL,
          token,
          uid,
          values.password,
        );
        setMessage(t("resetPassword.messages.success"));
        onSuccess();
      } catch (err: unknown) {
        const errorMessage = axios.isAxiosError(err)
          ? (err.response?.data as { error?: string } | undefined)?.error
          : undefined;
        setMessage(errorMessage || t("resetPassword.messages.error"));
      } finally {
        setLoading(false);
      }
    },
  });

  const handleTogglePassword = () => setShowPassword(!showPassword);

  return (
    <AppForm onSubmit={formik.handleSubmit}>
      <TextField
        fullWidth
        type={showPassword ? "text" : "password"}
        label={t("resetPassword.fields.password")}
        {...formik.getFieldProps("password")}
        margin="dense"
        required
        error={formik.touched.password && Boolean(formik.errors.password)}
        helperText={
          formik.touched.password && formik.errors.password
            ? formik.errors.password
            : t("resetPassword.passwordHint")
        }
        sx={{
          mb: 2.5,
          "& .MuiOutlinedInput-root": {
            minHeight: 56,
            borderRadius: 2.5,
            bgcolor: "background.default",
            transition: "box-shadow 150ms ease, border-color 150ms ease",
            "&.Mui-focused": {
              boxShadow: (theme) => `0 0 0 3px ${theme.palette.primary.main}26`,
            },
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlined color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={handleTogglePassword}
                edge="end"
                aria-label={t(
                  showPassword
                    ? "resetPassword.fields.hidePassword"
                    : "resetPassword.fields.showPassword",
                )}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Button
        fullWidth
        variant="contained"
        color="secondary"
        type="submit"
        disabled={loading}
        sx={{
          minHeight: 50,
          borderRadius: 2.5,
          fontWeight: 600,
          fontSize: "15px",
          color: "secondary.contrastText",
          boxShadow: "none",
          transition: "transform 150ms ease, box-shadow 150ms ease",
          "&:hover": {
            transform: "translateY(-1px)",
            boxShadow: (theme) =>
              `0 8px 18px ${theme.palette.secondary.main}30`,
          },
          "&.Mui-disabled": {
            color: "secondary.contrastText",
          },
        }}
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          t("resetPassword.buttons.submit")
        )}
      </Button>

      {message && (
        <Alert
          severity={
            message === t("resetPassword.messages.success")
              ? "success"
              : "error"
          }
          sx={{ mt: 2.5, borderRadius: 2 }}
        >
          {message}
        </Alert>
      )}
    </AppForm>
  );
};

export default ResetPasswordConfirmForm;
