import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import SearchOffRoundedIcon from "@mui/icons-material/SearchOffRounded";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import type { RootState } from "@/main/store/store";
import { routes } from "@/main/router/constants/routes";
import { EmptyLayout } from "@/main/layouts/EmptyLayout";

const Page404 = () => {
  const navigate = useNavigate();
  const mode = useSelector((state: RootState) => state.theme);
  const logo =
    mode === "dark" ? "/imges/logo-dark.png" : "/imges/logo-light.png";

  return (
    <EmptyLayout>
      <Box
        sx={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          px: { xs: 2, sm: 3 },
          py: { xs: 3, sm: 5 },
          overflow: "hidden",
          background: (theme) =>
            `radial-gradient(circle at 8% 12%, ${alpha(theme.palette.primary.main, 0.1)} 0, transparent 26%), radial-gradient(circle at 92% 88%, ${alpha(theme.palette.secondary.main, 0.08)} 0, transparent 28%), ${theme.palette.background.default}`,
        }}
      >
        <Container maxWidth="md" disableGutters>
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
                gridTemplateColumns: { xs: "1fr", md: "1.1fr 0.9fr" },
                minHeight: { md: 470 },
              }}
            >
              <Box
                sx={{
                  p: { xs: 3, sm: 5, md: 6 },
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "center",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.25}
                  mb={5}
                >
                  <Box
                    component="img"
                    src={logo}
                    alt=""
                    sx={{ width: 34, height: 34, objectFit: "contain" }}
                  />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Test Task
                  </Typography>
                </Stack>

                <Typography
                  component="span"
                  variant="overline"
                  sx={{
                    px: 1.25,
                    py: 0.5,
                    mb: 2,
                    borderRadius: 99,
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                    color: "primary.main",
                    fontWeight: 700,
                    letterSpacing: ".12em",
                  }}
                >
                  Error 404
                </Typography>

                <Typography
                  component="h1"
                  variant="h3"
                  sx={{
                    maxWidth: 430,
                    fontSize: { xs: 32, sm: 40 },
                    lineHeight: 1.12,
                    letterSpacing: "-.04em",
                    fontWeight: 750,
                  }}
                >
                  No encontramos esta página
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ mt: 2, maxWidth: 390, lineHeight: 1.75 }}
                >
                  Puede que el enlace esté mal escrito o que la página se haya
                  movido. Revisa la dirección o vuelve al inicio.
                </Typography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  sx={{ mt: 4, width: { xs: "100%", sm: "auto" } }}
                >
                  <Button
                    component={Link}
                    to={routes.HOME.path}
                    variant="contained"
                    startIcon={<HomeRoundedIcon />}
                    sx={{ px: 2.25, py: 1.15 }}
                  >
                    Ir al inicio
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ArrowBackRoundedIcon />}
                    onClick={() => navigate(-1)}
                    sx={{ px: 2.25, py: 1.15 }}
                  >
                    Volver atrás
                  </Button>
                </Stack>
              </Box>

              <Box
                aria-hidden="true"
                sx={{
                  position: "relative",
                  minHeight: { xs: 230, md: 470 },
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden",
                  borderTop: { xs: "1px solid", md: "none" },
                  borderLeft: { md: "1px solid" },
                  borderColor: "divider",
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.055),
                  backgroundImage: (theme) =>
                    `radial-gradient(${alpha(theme.palette.primary.main, 0.17)} 1px, transparent 1px)`,
                  backgroundSize: "20px 20px",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    width: 290,
                    height: 290,
                    borderRadius: "50%",
                    border: "1px solid",
                    borderColor: (theme) =>
                      alpha(theme.palette.primary.main, 0.18),
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    width: 220,
                    height: 220,
                    borderRadius: "50%",
                    border: "1px solid",
                    borderColor: (theme) =>
                      alpha(theme.palette.primary.main, 0.24),
                  }}
                />
                <Stack alignItems="center" spacing={0.5} sx={{ zIndex: 1 }}>
                  <SearchOffRoundedIcon
                    sx={{
                      fontSize: 64,
                      color: "primary.main",
                      mb: 0.5,
                    }}
                  />
                  <Typography
                    component="span"
                    sx={{
                      fontSize: { xs: 76, sm: 96 },
                      lineHeight: 1,
                      fontWeight: 800,
                      letterSpacing: "-.08em",
                      color: "primary.main",
                    }}
                  >
                    404
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 700,
                      letterSpacing: ".18em",
                    }}
                  >
                    PÁGINA NO DISPONIBLE
                  </Typography>
                </Stack>
                <Box
                  sx={{
                    position: "absolute",
                    top: "18%",
                    right: "16%",
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    bgcolor: "secondary.main",
                  }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    bottom: "17%",
                    left: "16%",
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    opacity: 0.65,
                  }}
                />
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </EmptyLayout>
  );
};

export default Page404;
