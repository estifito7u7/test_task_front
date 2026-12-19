import { Box, Button, Container, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { EmptyLayout } from "@/main/layouts/EmptyLayout";

const Page403 = () => {
  const location = useLocation();
  return (
    <EmptyLayout>
      <Container
        maxWidth="sm"
        sx={{
          minHeight: "100dvh",
          display: "grid",
          alignItems: "center",
          py: 4,
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography
            sx={{
              fontSize: { xs: 96, sm: 140 },
              fontWeight: 700,
              color: "primary.main",
              lineHeight: 1,
            }}
          >
            403
          </Typography>
          <Typography component="h1" variant="h4" sx={{ mt: 2 }}>
            Acceso restringido
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, mb: 3 }}>
            No tienes acceso a esta página. Inicia sesión con una cuenta que
            tenga los permisos necesarios.
          </Typography>
          <Button
            component={Link}
            to="/"
            state={{ from: location.state?.from }}
            variant="contained"
          >
            Iniciar sesión
          </Button>
        </Box>
      </Container>
    </EmptyLayout>
  );
};

export default Page403;
