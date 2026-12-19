import { appFormStyles } from "@/core/ui/components/appFormStyles";
import AppForm from "@/core/ui/components/AppForm";
import { useState } from "react";
import {
  TextField,
  Button,
  CircularProgress,
  Typography,
  InputAdornment,
  Box,
} from "@mui/material";
import { Email } from "@mui/icons-material";
import { useFormik } from "formik";
import * as yup from "yup";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";
import { required } from "@/main/I18n/helpers/validationFormsTranslate";

const PasswordResetForm = () => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // Validation schema usando tus helpers
  const validationSchema = yup.object({
    email: required(t, "passwordReset.fields.email"),
  });

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      setMessage("");

      try {
        await authentificationService.postPasswordReset(values.email);

        setMessage(t("passwordReset.messages.success"));
        setIsError(false);
      } catch (err: any) {
        let errorMsg = t("passwordReset.messages.errorNotFound");
        if (err.response && err.response.data) {
          errorMsg =
            err.response.data.error || t("passwordReset.messages.error");
        }
        setMessage(errorMsg);
        setIsError(true);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box
      sx={(theme) => ({
        ...appFormStyles(theme),
        bgcolor: "transparent",
        width: "100%",
        boxShadow: "none",
      })}
    >
      <Typography variant="h5" mb={3} fontWeight={700}>
        {t("passwordReset.title")}
      </Typography>

      <AppForm onSubmit={formik.handleSubmit} noValidate>
        <TextField
          fullWidth
          label={t("passwordReset.fields.email")}
          type="email"
          margin="normal"
          {...formik.getFieldProps("email")}
          error={formik.touched.email && Boolean(formik.errors.email)}
          helperText={formik.touched.email && formik.errors.email}
          sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Email />
              </InputAdornment>
            ),
          }}
        />

        <Button
          fullWidth
          variant="contained"
          type="submit"
          disabled={loading}
          sx={{
            borderRadius: 3,
            fontWeight: 600,
            fontSize: "16px",
            bgcolor: "button.main",
            color: "primary.contrastText",
            boxShadow: { xs: "none", sm: "0px 4px 12px rgba(0,0,0,0.15)" },
            transition: "all 0.3s ease",
            "&:hover": {
              transform: { xs: "none", sm: "scale(1.02)" },
              boxShadow: { xs: "none", sm: "0 6px 16px rgba(0,0,0,0.2)" },
              bgcolor: "button.dark",
            },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            t("passwordReset.buttons.submit")
          )}
        </Button>

        {message && (
          <Typography
            mt={2}
            textAlign="center"
            sx={{ color: isError ? "error.main" : "success.main" }}
          >
            {message}
          </Typography>
        )}
      </AppForm>
    </Box>
  );
};

export default PasswordResetForm;
