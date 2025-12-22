import { Box, Typography, Link } from "@mui/material";
import RegisterForm from "../components/Forms/RegisterForm";
import Logo_Image_White from '@/main/assets/logo_white.png';
import { useLanguage } from "@/main/I18n/hooks/useLocalization";


const RegisterPage = () => {
  const { t } = useLanguage();

  return (
    <Box display="flex" height="100vh" width="100%" sx={{ flexDirection: { xs: "column", md: "row" } }}>

      {/* Fondo  */}
      <Box
        flex={1}
        sx={{
          position: "relative",
          display: { xs: "none", md: "block" },
          background: "linear-gradient(135deg, #4E83E3 0%, #74A6F8 100%)",
          overflow: "hidden",
        }}
      >
        {/* Formas  */}
        <Box
          sx={{
            position: "absolute",
            width: 500,
            height: 500,
            bgcolor: "rgba(255,255,255,0.1)",
            borderRadius: "50%",
            top: "15%",
            left: "10%",
            transform: "rotate(45deg)",
            animation: "float1 6s ease-in-out infinite alternate",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 600,
            height: 600,
            bgcolor: "rgba(255,255,255,0.12)",
            borderRadius: "50%",
            bottom: "-120px",
            right: "-120px",
            transform: "rotate(-30deg)",
            animation: "float2 8s ease-in-out infinite alternate",
          }}
        />

        {/* Contenedor centrado absoluto */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            color: "white",
            px: 4,
          }}
        >
          <img
            src={Logo_Image_White}
            alt="TestTask Kanban Icon"
            style={{
              width: "280px",
              height: "280px",
              filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.5))",
              borderRadius: "20px",
              marginBottom: "20px",
            }}
          />
          <Typography
            variant="h4"
            sx={{ fontWeight: 600, textShadow: "0 3px 8px rgba(0,0,0,0.4)", lineHeight: 1.4 }}
          >
            {t("register.createAccount")}
          </Typography>
        </Box>
      </Box>

      {/* Formulario  */}
      <Box flex={1} display="flex" justifyContent="center" alignItems="center" px={3} bgcolor="#F8F9FF">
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
          <RegisterForm />
          <Typography textAlign="center" mt={3} sx={{ fontSize: "14px", color: "#4A5568" }}>
            {t("register.alreadyHaveAccount")} <Link href="/">{t("register.login")}</Link>
          </Typography>
        </Box>
      </Box>

      <style>
        {`
          @keyframes float1 {
            0% { transform: translateY(0px) rotate(45deg); }
            50% { transform: translateY(-25px) rotate(45deg); }
            100% { transform: translateY(0px) rotate(45deg); }
          }
          @keyframes float2 {
            0% { transform: translateY(0px) rotate(-30deg); }
            50% { transform: translateY(-35px) rotate(-30deg); }
            100% { transform: translateY(0px) rotate(-30deg); }
          }
        `}
      </style>
    </Box>
  );
};

export default RegisterPage;
