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
import { useNavigate } from "react-router-dom";
import { AppDispatch } from "@/main/store/store";
import { setCredentials, logOut } from "../../slices/authSlice";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Login as LoginIcon } from "@mui/icons-material";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

interface Props {
  handleOpenModal: () => void;
}

const LoginForm = ({ handleOpenModal }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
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
      await authentificationService.getCsrfToken();
      const result = await authentificationService.postLogin({
        email: values.email,
        password: values.password,
      });

      if (result.status === 200) {
       const { access, refresh, user } = result.data;  // ← AHORA TIENE refresh

  dispatch(setCredentials({ access, refresh, user }));  // ← PASA refresh

        // Persistencia opcional
        if (values.rememberMe) {
          localStorage.setItem("rememberedEmail", values.email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }
        localStorage.setItem("user", JSON.stringify(user));

        navigate("/dashboard");
      }
    } catch (error: any) {
      const message = error.response?.data?.error || t("login.errors.general");
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  },
});

  // const handleGoogleLoginSuccess = async (credentialResponse: any) => {
  //   const credential = credentialResponse.credential;
  //   if (!credential) {
  //     setErrorMessage(t("login.errors.google"));
  //     return;
  //   }
  //   setLoading(true);
  //   setErrorMessage(null);
  //   try {
  //     await authentificationService.getCsrfToken();
  //     const result = await authentificationService.postGoogleLogin(credential);
  //     const { access, user } = result.data;
  //     localStorage.setItem("access", access);
  //     localStorage.setItem("user", JSON.stringify(user));
  //     dispatch(setCredentials({ access, user }));
  //     navigate("/dashboard");
  //   } catch (error: any) {
  //     console.error(t("login.errors.google"), error);
  //     setErrorMessage(error.response?.data?.error || t("login.errors.google"));
  //   } finally {
  //     setLoading(false);
  //   }
  // };
// handleGoogleLoginSuccess → GOOGLE LOGIN
const handleGoogleLoginSuccess = async (credentialResponse: any) => {
  const credential = credentialResponse.credential;
  if (!credential) return setErrorMessage(t("login.errors.google"));

  setLoading(true);
  try {
    await authentificationService.getCsrfToken();
    const result = await authentificationService.postGoogleLogin(credential);
    
    const { access, refresh, user } = result.data;  // ← AHORA TIENE refresh

    dispatch(setCredentials({ access, refresh, user }));  // ← GUARDA refresh

    navigate("/dashboard");
  } catch (error: any) {
    setErrorMessage(error.response?.data?.error || t("login.errors.google"));
  } finally {
    setLoading(false);
  }
};


  const handleLogout = async () => {
    try {
      await authentificationService.postLogout();
      dispatch(logOut());
      localStorage.removeItem("access");
      localStorage.removeItem("user");
      navigate("/");
    } catch (error) {
      console.error(t("login.errors.logout"), error);
      setErrorMessage(t("login.errors.logout"));
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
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
          fontWeight: 700,
          fontSize: "16px",
          fontFamily: "'Inter', sans-serif",
          textTransform: "none",
          color: "white",
          boxShadow: "0px 6px 15px rgba(0,0,0,0.2)",
          background: "linear-gradient(90deg, #4E83E3 0%, #74A6F8 100%)",
          "&:hover": {
            transform: "scale(1.03)",
            boxShadow: "0px 8px 20px rgba(0,0,0,0.25)",
            background: "linear-gradient(90deg, #4672d6 0%, #5e92f0 100%)",
          },
          transition: "all 0.3s ease-in-out",
        }}
        disabled={loading}
      >
        {loading ? <CircularProgress size={24} color="inherit" /> : t("login.submit")}
      </Button>

      <Divider sx={{ mb: 3, color: "#CBD5E0" }}>{t("login.or")}</Divider>

      <Box display="flex" justifyContent="center" mb={3}>
        <GoogleLogin
          onSuccess={handleGoogleLoginSuccess}
          onError={() => {
            console.error(t("login.errors.google"));
            setErrorMessage(t("login.errors.google"));
          }}
        />
      </Box>

      <Typography textAlign="center" mt={2} sx={{ fontSize: "14px", color: "#4A5568" }}>
        {t("login.noAccount")} <Link href="/register">{t("login.register")}</Link>
      </Typography>

      <Typography textAlign="center" mt={1} sx={{ fontSize: "14px", color: "#4A5568" }}>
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
    </form>
  );
};

export default LoginForm;