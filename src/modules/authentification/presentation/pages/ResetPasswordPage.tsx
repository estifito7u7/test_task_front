import { Box, Container, Paper, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { LockReset, ShieldOutlined } from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";
import ResetPasswordConfirmForm from "../components/forms/ResetPasswordConfirmForm";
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
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        px: { xs: 2, sm: 3 },
        py: { xs: 3, sm: 5 },
        position: "relative",
        overflow: "hidden",
        bgcolor: "background.default",
        background: (theme) =>
          `radial-gradient(circle at 8% 12%, ${alpha(theme.palette.primary.main, 0.12)} 0, transparent 26%), radial-gradient(circle at 92% 88%, ${alpha(theme.palette.secondary.main, 0.08)} 0, transparent 28%), ${theme.palette.background.default}`,
      }}
    >
      <Container maxWidth="md" disableGutters sx={{ position: "relative" }}>
        <Paper
          elevation={0}
          sx={{
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: { xs: 3, sm: 4 },
            bgcolor: "background.paper",
            boxShadow: (theme) =>
              `0 24px 70px ${alpha(theme.palette.text.primary, 0.1)}`,
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "0.9fr 1.1fr" },
              minHeight: { md: 520 },
            }}
          >
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 4,
                p: { xs: 3, sm: 4, md: 5 },
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                borderBottom: { xs: "1px solid", md: "none" },
                borderRight: { md: "1px solid" },
                borderColor: "divider",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  width: 260,
                  height: 260,
                  borderRadius: "50%",
                  border: "1px solid",
                  borderColor: (theme) =>
                    alpha(theme.palette.primary.main, 0.22),
                  right: -105,
                  bottom: -100,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  width: 190,
                  height: 190,
                  borderRadius: "50%",
                  border: "1px solid",
                  borderColor: (theme) =>
                    alpha(theme.palette.primary.main, 0.2),
                  right: -70,
                  bottom: -65,
                }}
              />

              <Stack direction="row" alignItems="center" spacing={1.25}>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 2,
                    bgcolor: "background.paper",
                    color: "secondary.main",
                    boxShadow: (theme) =>
                      `0 4px 14px ${alpha(theme.palette.text.primary, 0.08)}`,
                  }}
                >
                  <ShieldOutlined fontSize="small" />
                </Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Test Task
                </Typography>
              </Stack>

              <Box sx={{ position: "relative", maxWidth: 350 }}>
                <Typography
                  variant="overline"
                  sx={{
                    color: "secondary.main",
                    fontWeight: 700,
                    letterSpacing: ".14em",
                  }}
                >
                  {t("resetPassword.eyebrow")}
                </Typography>
                <Typography
                  component="h2"
                  variant="h4"
                  sx={{
                    mt: 1,
                    fontSize: { xs: 25, sm: 30 },
                    lineHeight: 1.2,
                    letterSpacing: "-.035em",
                    fontWeight: 750,
                  }}
                >
                  {t("resetPassword.securityTitle")}
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ mt: 1.5, lineHeight: 1.75 }}
                >
                  {t("resetPassword.securityDescription")}
                </Typography>
              </Box>
            </Box>

            <Box
              component="main"
              sx={{
                p: { xs: 3, sm: 4, md: 5 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} mb={2.5}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 2.5,
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.16),
                    color: "secondary.main",
                  }}
                >
                  <LockReset />
                </Box>
                <Typography
                  variant="overline"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 700,
                    letterSpacing: ".12em",
                  }}
                >
                  {t("resetPassword.eyebrow")}
                </Typography>
              </Stack>

              <Typography
                component="h1"
                variant="h4"
                sx={{
                  fontSize: { xs: 25, sm: 30 },
                  lineHeight: 1.2,
                  letterSpacing: "-.035em",
                  fontWeight: 750,
                }}
              >
                {t("resetPassword.title")}
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 1, mb: 3.5, lineHeight: 1.7 }}
              >
                {t("resetPassword.subtitle")}
              </Typography>

              <ResetPasswordConfirmForm
                uid={uid!}
                token={token!}
                onSuccess={handleSuccess}
              />
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default ResetPasswordPage;
