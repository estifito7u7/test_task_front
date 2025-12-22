import { Box, Typography } from "@mui/material";
import { LockReset } from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";
import ResetPasswordConfirmForm from "../components/Forms/ResetPasswordConfirmForm";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

const ResetPasswordPage = () => {
  const { t } = useLanguage();
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const handleSuccess = () => {
    setTimeout(() => navigate("/"), 2000);
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
      bgcolor="#f9f9f9"
      px={2}
    >
      <Box
        p={{ xs: 5, sm: 6 }}
        borderRadius={6}
        width={{ xs: "100%", sm: 440, md: 500 }}
        maxWidth={550}
        sx={{
          boxShadow: { xs: "none", sm: "0 20px 40px rgba(0,0,0,0.15)" },
          transition: "all 0.3s ease",
          "&:hover": {
            transform: { xs: "none", sm: "scale(1.02)" },
            boxShadow: { xs: "none", sm: "0 25px 60px rgba(0,0,0,0.2)" },
          },
          background: "linear-gradient(180deg, #ffffff 0%, #f1f3ff 100%)",
        }}
      >
        <Box textAlign="center" mb={3}>
          <LockReset sx={{ fontSize: 50, color: "#4E83E3", mb: 1 }} />
          <Typography variant="h5" fontWeight={700}>
            {t("resetPassword.title")}
          </Typography>
        </Box>

        <ResetPasswordConfirmForm
          uid={uid!}
          token={token!}
          onSuccess={handleSuccess}
        />
      </Box>
    </Box>
  );
};

export default ResetPasswordPage;
