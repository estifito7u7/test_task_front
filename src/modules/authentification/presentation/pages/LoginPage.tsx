import { Box, Typography } from "@mui/material";
import { useState } from "react";
import LoginForm from "../components/forms/LoginForm";
import Logo_Image_White from "@/main/assets/logo_white.png";
import CustomModal from "@/core/ui/components/Modal";
import PasswordResetForm from "../components/forms/PasswordResetForm";
import { useLanguage } from "@/main/I18n/hooks/useLocalization";

const LoginPage = () => {
  const { t } = useLanguage();
  const [openModal, setOpenModal] = useState(false);
  const handleCloseModal = () => setOpenModal(false);
  const handleOpenModal = () => setOpenModal(true);

  return (
    <Box
      className="auth-page"
      display="flex"
      minHeight="100dvh"
      width="100%"
      sx={{
        flexDirection: { xs: "column", md: "row" },
        minHeight: "100vh",
        "@supports (height: 100dvh)": { minHeight: "100dvh" },
        boxSizing: "border-box",
        "& *": { boxSizing: "border-box" },
        "& .MuiInputBase-input": { fontSize: { xs: "16px", sm: "1rem" } },
        "& .MuiFormHelperText-root, & .MuiAlert-message": {
          overflowWrap: "anywhere",
        },
        "& .MuiButton-root": { minHeight: 44 },
        "& .MuiLink-root": { display: "inline-block", py: 0.5 },
      }}
    >
      <Box
        flex={1}
        sx={{
          position: "relative",
          display: { xs: "none", md: "flex" },
          minWidth: 0,
          alignItems: "center",
          justifyContent: "center",
          p: { md: 3, lg: 5 },
          background:
            "linear-gradient(135deg, #6D4935 0%, #A16D4B 55%, #DCA077 100%)",
          overflow: "hidden",
        }}
      >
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

        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            color: "white",
            px: { md: 1, lg: 4 },
            width: "100%",
            maxWidth: { md: 540, lg: 620, xl: 720 },
          }}
        >
          <img
            src={Logo_Image_White}
            alt={t("login.logoAlt")}
            style={{
              width: "clamp(160px, 18vw, 280px)",
              maxWidth: "100%",
              height: "auto",
              objectFit: "contain",
              filter: "drop-shadow(0 6px 16px rgba(41,33,29,0.15))",
              borderRadius: "20px",
              marginBottom: "20px",
            }}
          />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 600,
              letterSpacing: "-0.02em",
              fontSize: "clamp(1.5rem, 2.3vw, 2.125rem)",
              lineHeight: 1.4,
            }}
          >
            {t("login.title")}
          </Typography>
        </Box>
      </Box>

      <Box
        flex={1}
        display="flex"
        justifyContent="center"
        alignItems="center"
        px={{ xs: 1.5, sm: 3, md: 2.5, lg: 4 }}
        py={{ xs: 2, sm: 4, md: 3, lg: 5 }}
        sx={{
          minWidth: 0,
          width: { xs: "100%", md: "auto" },
          "@media (max-height: 600px)": { py: 2, alignItems: "flex-start" },
        }}
        bgcolor="background.default"
      >
        <Box
          p={{ xs: 2, sm: 4, md: 3, lg: 4, xl: 5 }}
          borderRadius={4}
          width="100%"
          maxWidth={{ xs: 480, lg: 560, xl: 640 }}
          sx={{
            minWidth: 0,
            overflowWrap: "anywhere",
            borderRadius: { xs: 3, sm: 4 },
            border: "1px solid",
            borderColor: "divider",
            boxShadow: { xs: "none", sm: "0 12px 36px rgba(41,33,29,0.06)" },
            bgcolor: "background.paper",
            "& .MuiLink-root": { fontWeight: 600, textUnderlineOffset: "3px" },
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "text.primary",
              letterSpacing: "-0.02em",
              mb: 1,
            }}
          >
            {t("login.submit")}
          </Typography>
          <LoginForm handleOpenModal={handleOpenModal} />
        </Box>
      </Box>

      <CustomModal
        open={openModal}
        onClose={handleCloseModal}
        widthModal="400px"
        sx={{
          width: "min(400px, calc(100vw - 24px))",
          maxHeight: "calc(100vh - 32px)",
          "@supports (height: 100dvh)": { maxHeight: "calc(100dvh - 32px)" },
          overflowY: "auto",
          boxSizing: "border-box",
          p: { xs: 2, sm: 4 },
          "& .MuiInputBase-input": { fontSize: "16px" },
          "& > .MuiBox-root": {
            position: "static",
            transform: "none",
            width: "100%",
            p: 0,
            boxShadow: "none",
            boxSizing: "border-box",
            overflowWrap: "anywhere",
          },
        }}
      >
        <PasswordResetForm />
      </CustomModal>

      <style>
        {`
          @media (prefers-reduced-motion: reduce) {
            .auth-page * { animation: none !important; }
          }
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

export default LoginPage;
