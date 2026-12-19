import * as React from "react";
import { alpha, extendTheme } from "@mui/material/styles";
import DashboardIcon from "@mui/icons-material/Dashboard";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import FolderIcon from "@mui/icons-material/Folder";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import LibraryBooksOutlinedIcon from "@mui/icons-material/LibraryBooksOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import {
  AppProvider,
  Navigation,
  Router,
  Session,
} from "@toolpad/core/AppProvider";
import { DashboardLayout } from "@toolpad/core/DashboardLayout";
import {
  AccountPopoverHeader,
  AccountPopoverFooter,
  AccountPreview,
} from "@toolpad/core/Account";

import { PageContainer } from "@toolpad/core/PageContainer";
import { ReactNode,  useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Divider, Stack, Typography } from "@mui/material";
import { RootState } from "../store/store";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { logOut } from "@/modules/authentification/presentation/slices/authSlice";
import { routes } from "../router/constants/routes";


const NAVIGATION: Navigation = [
  {
    kind: "header",
    title: "Main items",
  },
  {
    segment: "dashboard",
    title: "Home",
    icon: <DashboardIcon />,
  },
  {
    segment: "templates",
    title: "Plantillas",
    icon: <LibraryBooksOutlinedIcon />,
    children: [
      {
        segment: "create-templates",
        title: "Crear Plantillas",
        pattern: "{create-templates/:templateId}*",
        icon: <CreateNewFolderIcon />,
      },
      {
        segment: "",
        title: "Mis Plantillas",
        icon: <FolderIcon />,
      },
    ],
  },
  {
    segment: "projects",
    title: "Proyectos",
    icon: <WorkspacesOutlinedIcon />,
    pattern: "projects{/:projectId}*",
    children: [
      {
        segment: "",
        title: "Mis proyectos",
        icon: <ViewKanbanOutlinedIcon />,
      },
      {
        segment: "archived-projects",
        title: "Proyectos archivados",
        icon: <ArchiveOutlinedIcon />,
      },
    ],
  },
];

const lightPalette = {
  mode: "light",
  primary: { main: "#0B5FFF", contrastText: "#FFFFFF" },
  secondary: { main: "#1F2A44", contrastText: "#FFFFFF" },
  background: { default: "#F6F7FB", paper: "#FFFFFF" },
  text: { primary: "#0B1220", secondary: "#475569" },
  error: { main: "#E11D48" },
  warning: { main: "#F59E0B" },
  info: { main: "#2563EB" },
  success: { main: "#15803D" },
};

const darkPalette = {
  mode: "dark",
  primary: { main: "#4C8DFF", contrastText: "#0B1220" },
  secondary: { main: "#94A3B8", contrastText: "#0B1220" },
  background: { default: "#0A0F1E", paper: "#121A2B" },
  text: { primary: "#F8FAFC", secondary: "#CBD5E1" },
  error: { main: "#FB7185" },
  warning: { main: "#FBBF24" },
  info: { main: "#60A5FA" },
  success: { main: "#22C55E" },
};

export const getTheme = (mode: "light" | "dark") =>
  createTheme({
    palette: mode === "light" ? lightPalette : darkPalette,
    typography: {
      fontFamily: "'IBM Plex Sans', 'Source Sans 3', 'Segoe UI', sans-serif",
      fontSize: 15,
      h1: { fontSize: "2.35rem", fontWeight: 700, letterSpacing: "-0.015em" },
      h2: { fontSize: "1.85rem", fontWeight: 650, letterSpacing: "-0.01em" },
      h3: { fontSize: "1.5rem", fontWeight: 600 },
      h4: { fontSize: "1.22rem", fontWeight: 600 },
      h5: { fontSize: "1.05rem", fontWeight: 600 },
      body1: { fontSize: "1rem", lineHeight: 1.65 },
      body2: { fontSize: "0.95rem", lineHeight: 1.6 },
      button: { textTransform: "none", fontWeight: 600, letterSpacing: "0.02em" },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: "14px",
            padding: "9px 22px",
            boxShadow: "none",
            "&:hover": {
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            },
          },
          containedPrimary: {
            background: "linear-gradient(90deg, #0B5FFF, #2D7DFF)",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: "18px",
            boxShadow: "0 8px 22px rgba(15, 23, 42, 0.08)",
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 12,
              "& fieldset": { borderColor: "#E2E8F0" },
              "&:hover fieldset": { borderColor: "#94A3B8" },
              "&.Mui-focused fieldset": { borderColor: "#0B5FFF" },
              "& input": {
                background: "transparent",
              },
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            borderRadius: "0 0 14px 14px",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: "14px",
          },
        },
      },
    },
  });

export const demoTheme = extendTheme({
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  colorSchemeSelector: "class",
  typography: {
    fontFamily: "'IBM Plex Sans', 'Source Sans 3', 'Segoe UI', sans-serif",
    h1: { fontWeight: 700, letterSpacing: "-0.015em" },
    h2: { fontWeight: 650, letterSpacing: "-0.01em" },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    body1: { fontWeight: 450, lineHeight: 1.65 },
    body2: { fontWeight: 450, lineHeight: 1.6 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: "none",
          fontWeight: 600,
          transition: "all 0.2s ease",
          "&:hover": {
            boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
          },
        },
      },
    },
  },
  breakpoints: {
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
});

function useDemoRouter(): Router {
  const navigate = useNavigate();
  const location = useLocation();

  return React.useMemo(() => {
    return {
      pathname: location.pathname,
      searchParams: new URLSearchParams(location.search),
      navigate: (path: string | URL) => {
        const newPath = String(path);
        navigate(newPath);
      },
    };
  }, [location, navigate]);
}

type LayoutProps = {
  children: ReactNode;
};

const buildUserImage = (photo?: string | null) => {
  if (!photo) return undefined;
  if (/^https?:\/\//i.test(photo)) return photo;
  return `http://127.0.0.1:8000${photo.startsWith("/") ? photo : `/${photo}`}`;
};

export default function DrawerLayout({ children }: LayoutProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [session, setSession] = useState<Session | null>(null);

  React.useEffect(() => {
    if (!user) {
      setSession(null);
      return;
    }

    setSession({
      user: {
        name: user.get_full_name || user.first_name,
        email: user.email,
        image: buildUserImage(user.photo),
      },
    });
  }, [user]);





  const handleClickLogout = React.useCallback(async () => {
    try {
      await authentificationService.postLogout();
    } catch (error) {
      console.error("Error al hacer logout:", error);
    } finally {
      localStorage.removeItem("rememberedEmail");
      dispatch(logOut());
      setSession(null);
      navigate("/");
    }
  }, [dispatch, navigate]);

  const authentication = React.useMemo(() => {
    return {
      signIn: () => {
        if (!user) return;
        setSession({
          user: {
            name: user.get_full_name || user.first_name,
            email: user.email,
            image: buildUserImage(user.photo),
          },
        });
      },
      signOut: () => {
        handleClickLogout();
      },
    };
  }, [user, handleClickLogout]);

  const router = useDemoRouter();

  const AccountPopoverContent = React.useCallback(() => {
    return (
      <Stack direction="column" sx={{ minWidth: 280 }}>
        <Box
          sx={{
            px: 2,
            py: 1.5,
            background: (theme) =>
              `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.12)} 0%, transparent 100%)`,
          }}
        >
          <Typography variant="overline" sx={{ color: "text.secondary", letterSpacing: 1 }}>
            Cuenta
          </Typography>
          <AccountPopoverHeader sx={{ p: 0, mt: 0.5 }}>
            <AccountPreview variant="expanded" />
          </AccountPopoverHeader>
        </Box>
        <Divider />
        <Button
          variant="outlined"
          color="primary"
          startIcon={<PersonOutlineIcon />}
          onClick={() => navigate(routes.PROFILE.path)}
          sx={{
            justifyContent: "flex-start",
            mx: 1.5,
            my: 1.25,
            borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
            "&:hover": { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1) },
          }}
        >
          Modificar información
        </Button>
        <Divider />
        <AccountPopoverFooter sx={{ justifyContent: "flex-start", px: 1.5, py: 1 }}>
          <Button
            variant="text"
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleClickLogout}
            sx={{
              justifyContent: "flex-start",
              width: "100%",
              color: "text.secondary",
              "&:hover": { bgcolor: "action.hover", color: "text.primary" },
            }}
          >
            Cerrar sesión
          </Button>
        </AccountPopoverFooter>
      </Stack>
    );
  }, [navigate, handleClickLogout]);

  return (
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={NAVIGATION}
      theme={demoTheme}
      router={router}
    >
      <DashboardLayout
        slotProps={{
          toolbarAccount: {
            slots: { popoverContent: AccountPopoverContent },
            slotProps: {
              popover: {
                slotProps: {
                  paper: {
                    sx: {
                      borderRadius: 2,
                      border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
                    },
                  },
                },
              },
            },
          },
        }}
      >
        <PageContainer
          key={router.pathname}
          sx={{
            width: "100%",
            maxWidth: {
              xs: "100%",
              sm: "90%",
              md: "90%",
              lg: "95%",
              xl: "98%",
            },
            marginLeft: "auto",
            marginRight: "auto",
            padding: 2,
            boxSizing: "border-box",
          }}
        >
          {children}
        </PageContainer>
      </DashboardLayout>
    </AppProvider>
  );
}
