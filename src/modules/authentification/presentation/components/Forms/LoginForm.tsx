import AppForm from "@/core/ui/components/AppForm";
import {
  Button,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox,
  Link,
  CircularProgress,
  Box,
  Divider,
  Alert,
} from "@mui/material";
import { useFormik } from "formik";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { AppDispatch } from "@/main/store/store";
import { setCredentials, logOut } from "../../slices/authSlice";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Login as LoginIcon } from "@mui/icons-material";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

interface Props {
  handleOpenModal: () => void;
}

type GoogleCredentialResponse = {
  credential?: string;
};

const LoginForm = ({ handleOpenModal }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const destination =
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !from.includes("\\") &&
    from !== "/" &&
    !from.startsWith("/403")
      ? from
      : "/dashboard";
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { t } = useLanguage();

  const validationSchema = yup.object({
    email: yup.string().required(t("login.validation.emailRequired")),
    password: yup.string().required(t("login.validation.passwordRequired")),
    rememberMe: yup.boolean(),
  });

  const formik = useFormik({
    initialValues: {
      email: localStorage.getItem("rememberedEmail") || "",
      password: "",
      rememberMe: Boolean(localStorage.getItem("rememberedEmail")),
    },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const result = await authentificationService.postLogin({
          email: values.email,
          password: values.password,
        });

        const { access, user } = result;
        dispatch(setCredentials({ access, user }));
        if (values.rememberMe) {
          localStorage.setItem("rememberedEmail", values.email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }
        navigate(destination, { replace: true });
      } catch (error: unknown) {
        const responseData = axios.isAxiosError(error)
          ? (error.response?.data as
              | {
                  code?: string;
                  error?: string;
                  non_field_errors?: string[];
                }
              | undefined)
          : undefined;
        const message =
          responseData?.code === "account_provider_conflict"
            ? t("login.errors.passwordProviderConflict")
            : responseData?.error ||
              responseData?.non_field_errors?.[0] ||
              t("login.errors.general");
        setErrorMessage(message);
      } finally {
        setLoading(false);
      }
    },
  });

  const handleGoogleLoginSuccess = async (
    credentialResponse: GoogleCredentialResponse,
  ) => {
    const credential = credentialResponse.credential;
    if (!credential) return setErrorMessage(t("login.errors.google"));

    setLoading(true);
    try {
      const result = await authentificationService.postGoogleLogin(credential);
      const { access, user } = result;
      const claims = jwtDecode<{
        picture?: string;
        photo?: string;
        avatar?: string;
        avatar_url?: string;
        image?: string;
      }>(credential);
      const googlePicture =
        claims.picture ||
        claims.photo ||
        claims.avatar ||
        claims.avatar_url ||
        claims.image;
      const backendPhoto = [
        user.photo,
        user.picture,
        user.avatar,
        user.avatar_url,
        user.image,
      ].find(
        (value): value is string =>
          typeof value === "string" &&
          !!value.trim() &&
          !["null", "undefined"].includes(value.trim().toLowerCase()),
      );
      const profilePhoto = backendPhoto || googlePicture || "";
      if (googlePicture && user.email) {
        localStorage.setItem(
          `google-profile-photo:${user.email.toLowerCase()}`,
          googlePicture,
        );
      }
      dispatch(
        setCredentials({ access, user: { ...user, photo: profilePhoto } }),
      );
      navigate(destination, { replace: true });
    } catch (error: unknown) {
      const responseData = axios.isAxiosError(error)
        ? (error.response?.data as
            | { code?: string; error?: string }
            | undefined)
        : undefined;
      const message =
        responseData?.code === "account_provider_conflict"
          ? t("login.errors.googleProviderConflict")
          : responseData?.error || t("login.errors.google");
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authentificationService.postLogout();
      dispatch(logOut());
      localStorage.removeItem("rememberedEmail");
      navigate("/");
    } catch (error) {
      console.error(t("login.errors.logout"), error);
      setErrorMessage(t("login.errors.logout"));
    }
  };

  return (
    <AppForm onSubmit={formik.handleSubmit}>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}
      <TextField
        fullWidth
        label={t("login.email")}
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
      />

      <TextField
        fullWidth
        label={t("login.password")}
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
      />

      <FormControlLabel
        control={
          <Checkbox
            name="rememberMe"
            checked={formik.values.rememberMe}
            onChange={formik.handleChange}
          />
        }
        label={t("login.rememberMe")}
        sx={{ mb: 3 }}
      />

      <Button
        fullWidth
        variant="contained"
        color="primary"
        type="submit"
        startIcon={<LoginIcon />}
        sx={{
          mb: 3,
          borderRadius: 3,
          fontWeight: 600,
          fontSize: "15px",
          py: 1.5,
          textTransform: "none",
          fontFamily: "inherit",
          color: "primary.contrastText",
          boxShadow: "0 4px 12px rgba(236,164,119,0.10)",
          bgcolor: "button.main",
          "&:hover": {
            boxShadow: "0 6px 16px rgba(236,164,119,0.15)",
            bgcolor: "button.dark",
          },
          transition: "background 0.2s ease, box-shadow 0.2s ease",
        }}
        disabled={loading}
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          t("login.submit")
        )}
      </Button>

      <Divider sx={{ mb: 3, color: "text.secondary" }}>{t("login.or")}</Divider>

      <Box display="flex" justifyContent="center" mb={3}>
        <GoogleLogin
          onSuccess={handleGoogleLoginSuccess}
          onError={() => {
            console.error(t("login.errors.google"));
            setErrorMessage(t("login.errors.google"));
          }}
        />
      </Box>

      <Typography
        textAlign="center"
        mt={2}
        sx={{ fontSize: "14px", color: "text.secondary" }}
      >
        {t("login.noAccount")}{" "}
        <Link href="/register">{t("login.register")}</Link>
      </Typography>

      <Typography
        textAlign="center"
        mt={1}
        sx={{ fontSize: "14px", color: "text.secondary" }}
      >
        <Link href="#" onClick={handleOpenModal}>
          {t("login.forgotPassword")}
        </Link>
      </Typography>

      <Button
        fullWidth
        variant="outlined"
        color="secondary"
        onClick={handleLogout}
        sx={{ mt: 2, borderRadius: 3 }}
      >
        {t("login.logout")}
      </Button>
    </AppForm>
  );
};

export default LoginForm;
