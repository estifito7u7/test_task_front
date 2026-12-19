import { typography } from "@/core/theme/foundations/typography";
import {
  palette as lightPalette,
  darkPalette,
} from "@/core/theme/foundations/palette";
import { components as sharedComponents } from "@/core/theme/components";
import * as React from "react";
import {
  alpha,
  createTheme,
  extendTheme,
  useColorScheme,
} from "@mui/material/styles";
import DashboardIcon from "@mui/icons-material/Dashboard";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import WorkspacesOutlinedIcon from "@mui/icons-material/WorkspacesOutlined";
import FolderIcon from "@mui/icons-material/Folder";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import LibraryBooksOutlinedIcon from "@mui/icons-material/LibraryBooksOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { NotificationsBell } from "../../core/notifications/NotificationsBell";
import { ConnectionStatus } from "../../core/websocket/ConnectionStatus";
import { toast } from "react-toastify";
import {
  AppProvider,
  Navigation,
  Router,
  Session,
} from "@toolpad/core/AppProvider";
import { DashboardLayout, ToolbarActions } from "@toolpad/core/DashboardLayout";
import {
  AccountPopoverHeader,
  AccountPopoverFooter,
  AccountPreview,
} from "@toolpad/core/Account";

import { PageContainer } from "@toolpad/core/PageContainer";
import { ReactNode, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Divider, Stack, Typography } from "@mui/material";
import { RootState } from "../store/store";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { logOut } from "@/modules/authentification/presentation/slices/authSlice";
import { routes } from "../router/constants/routes";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";

function CollectionPageHeader() {
  return null;
}

function AppBrandLogo() {
  const { mode, systemMode } = useColorScheme();
  const isDark =
    mode === "dark" || (mode === "system" && systemMode === "dark");

  return (
    <Box
      component="img"
      src={isDark ? "/imges/logo-dark.png" : "/imges/logo-light.png"}
      alt="Test Task logo"
      sx={{ width: 32, height: 32, objectFit: "contain" }}
    />
  );
}

function DashboardToolbarActions() {
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <NotificationsBell />
      <ToolbarActions />
    </Stack>
  );
}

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
    segment: "workspace",
    title: "Espacio de trabajo",
    icon: <WorkspacesOutlinedIcon />,
    pattern: "workspace{/:workspaceSection}*",
    children: [
      { segment: "tasks", title: "Mis tareas", icon: <TaskAltIcon /> },
      {
        segment: "projects",
        title: "Proyectos a mi cargo",
        icon: <ViewKanbanOutlinedIcon />,
      },
    ],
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

export const getTheme = (mode: "light" | "dark") =>
  createTheme({
    palette: mode === "light" ? lightPalette : darkPalette,
    typography,
    components: {
      ...sharedComponents,
      MuiButton: {
        styleOverrides: {
          ...sharedComponents.MuiButton?.styleOverrides,
          root: {
            borderRadius: "10px",
            padding: "9px 22px",
            boxShadow: "none",
            "&:hover": {
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            },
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
              "& fieldset": { borderColor: "divider" },
              "&:hover fieldset": { borderColor: "primary.main" },
              "&.Mui-focused fieldset": { borderColor: "primary.main" },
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
  typography,
  components: {
    ...sharedComponents,
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        ...sharedComponents.MuiButton?.styleOverrides,
        root: {
          borderRadius: 12,
          textTransform: "none",
          fontWeight: 600,
          transition: "all 0.2s ease",
          "&:hover": {
            boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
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

export default function DrawerLayout({ children }: LayoutProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [session, setSession] = useState<Session | null>(null);
  // La foto vive en /media/ y exige Authorization: se descarga de forma autenticada.
  const userImage = useProtectedImage(user?.photo);

  React.useEffect(() => {
    if (!user) {
      setSession(null);
      return;
    }

    setSession({
      user: {
        name: user.get_full_name || user.first_name,
        email: user.email,
        image: userImage || undefined,
      },
    });
  }, [user, userImage]);

  const handleClickLogout = React.useCallback(async () => {
    try {
      await authentificationService.postLogout();
    } catch (error) {
      console.error("Error al hacer logout:", error);
      toast.error(
        "La sesión local se cerró, pero no se pudo cerrar en el servidor. Reconecta y vuelve a cerrar sesión.",
      );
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
            image: userImage || undefined,
          },
        });
      },
      signOut: () => {
        handleClickLogout();
      },
    };
  }, [user, userImage, handleClickLogout]);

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
          <Typography
            variant="overline"
            sx={{ color: "text.secondary", letterSpacing: 1 }}
          >
            Cuenta
          </Typography>
          <AccountPopoverHeader sx={{ p: 0, mt: 0.5 }}>
            <AccountPreview variant="expanded" />
          </AccountPopoverHeader>
          <Box sx={{ mt: 1 }}>
            <ConnectionStatus />
          </Box>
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
            "&:hover": {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
            },
          }}
        >
          Modificar información
        </Button>
        <Divider />
        <AccountPopoverFooter
          sx={{ justifyContent: "flex-start", px: 1.5, py: 1 }}
        >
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
      branding={{
        logo: <AppBrandLogo />,
        title: "Test Task",
      }}
      theme={demoTheme}
      router={router}
    >
      <DashboardLayout
        slots={{ toolbarActions: DashboardToolbarActions }}
        sx={
          /^\/(?:projects(?:\/\d+)?|templates)\/?$/.test(router.pathname)
            ? {
                height: "100dvh",
                overflow: "hidden",
                "& main": { overflow: "hidden", minHeight: 0, minWidth: 0 },
              }
            : { "& main": { minWidth: 0 } }
        }
        slotProps={{
          toolbarAccount: {
            slots: { popoverContent: AccountPopoverContent },
            slotProps: {
              popover: {
                slotProps: {
                  paper: {
                    sx: {
                      borderRadius: 2,
                      border: (theme) =>
                        `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
                    },
                  },
                },
              },
            },
          },
        }}
      >
        <PageContainer
          slots={
            /^\/(dashboard|profile|projects|templates|workspace)(\/|$)/.test(
              router.pathname,
            )
              ? { header: CollectionPageHeader }
              : undefined
          }
          key={router.pathname}
          sx={{
            width: "100%",
            minWidth: 0,
            maxWidth: {
              xs: "100%",
              sm: "90%",
              md: "90%",
              lg: "95%",
              xl: "98%",
            },
            marginLeft: "auto",
            marginRight: "auto",
            padding: { xs: 1, sm: 2 },
            boxSizing: "border-box",
            "& > .MuiStack-root": { minHeight: 0, my: 0, gap: 0 },
            "& > .MuiStack-root > .MuiBox-root:last-child": {
              minHeight: 0,
              minWidth: 0,
              marginTop: 0,
            },
            ...(/^\/(projects|templates)\/?$/.test(router.pathname) && {
              minHeight: 0,
              overflow: "hidden",
            }),
            ...(/^\/projects\/\d+\/?$/.test(router.pathname) && {
              minHeight: 0,
              overflow: "hidden",
              padding: { xs: 1, sm: 2 },
              "& > .MuiStack-root": { minHeight: 0, my: 0, gap: 1 },
              "& > .MuiStack-root > :first-child": { flexShrink: 0 },
              "& > .MuiStack-root > .MuiBox-root:last-child": {
                minHeight: 0,
                minWidth: 0,
                overflow: "hidden",
              },
              "@media (max-height: 600px)": {
                "& .MuiBreadcrumbs-root": { display: "none" },
                "& h4": { fontSize: 20, lineHeight: 1.2 },
              },
            }),
          }}
        >
          {children}
        </PageContainer>
      </DashboardLayout>
    </AppProvider>
  );
}
