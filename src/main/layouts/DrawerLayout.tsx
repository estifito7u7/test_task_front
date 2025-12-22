import * as React from "react";
import { extendTheme } from "@mui/material/styles";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FolderIcon from "@mui/icons-material/Folder";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import {
  AppProvider,
  Navigation,
  Router,
  Session,
} from "@toolpad/core/AppProvider";
import { DashboardLayout } from "@toolpad/core/DashboardLayout";

import { PageContainer } from "@toolpad/core/PageContainer";
import { ReactNode, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store/store";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { logOut } from "@/modules/authentification/presentation/slices/authSlice";
const backendURL = "http://localhost:8000";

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
    icon: <FolderIcon />,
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
      },
    ],
  },
  {
    segment: "projects",
    title: "Mis proyectos",
    icon: <ShoppingCartIcon />,
    pattern: "projects{/:projectId}*",
  },
  {
    segment: "archived-projects",
    title: "Proyectos archivados",
    icon: <FolderIcon />,
    pattern: "archived-projects{/:archivedProjectId}*",
  },
];

//  const lightPalette = {
//   mode: "light",
//   primary: { main: "#4E83E3", contrastText: "#fff" },
//   secondary: { main: "#1E1E1E", contrastText: "#fff" },
//   background: { default: "#F4F6F8", paper: "#fff" },
//   text: { primary: "#1E1E1E", secondary: "#555" },
//   error: { main: "#DA3B3A" },
//   warning: { main: "#FBC02D" },
//   info: { main: "#0288D1" },
//   success: { main: "#2E7D32" },
//   paletteColors: {
//     primary: "#4E83E3",
//     secondary: "#1E1E1E",
//     tertiary: "#0288D1",
//     quaternary: "#E0EBFF",
//     quinary: "#ffffff",
//   },
// };

//  const darkPalette = {
//   mode: "dark",
//   primary: { main: "#82B1FF", contrastText: "#000" },
//   secondary: { main: "#EEEEEE", contrastText: "#000" },
//   background: { default: "#121212", paper: "#1E1E1E" },
//   text: { primary: "#fff", secondary: "#bbb" },
//   error: { main: "#FF5252" },
//   warning: { main: "#FFD740" },
//   info: { main: "#29B6F6" },
//   success: { main: "#66BB6A" },
//   paletteColors: {
//     primary: "#82B1FF",
//     secondary: "#EEEEEE",
//     tertiary: "#29B6F6",
//     quaternary: "#333",
//     quinary: "#1E1E1E",
//   },
// };

// const lightPalette = {
//   mode: "light",
//   primary: { main: "#3B82F6", contrastText: "#ffffff" }, // azul moderno
//   secondary: { main: "#6B7280", contrastText: "#ffffff" }, // gris neutro
//   background: { default: "#F9FAFB", paper: "#ffffff" }, // más suave
//   text: { primary: "#111827", secondary: "#4B5563" }, // gris oscuro y medio
//   error: { main: "#EF4444" },   // rojo vibrante pero no agresivo
//   warning: { main: "#F59E0B" }, // naranja accesible
//   info: { main: "#0EA5E9" },    // celeste balanceado
//   success: { main: "#22C55E" }, // verde moderno
//   paletteColors: {
//     primary: "#3B82F6",
//     secondary: "#6B7280",
//     tertiary: "#0EA5E9",
//     quaternary: "#E0F2FE", // azul muy claro (fondos suaves)
//     quinary: "#F3F4F6",    // gris claro neutro
//   },
// };

// const darkPalette = {
//   mode: "dark",
//   primary: { main: "#60A5FA", contrastText: "#0f172a" }, // azul accesible
//   secondary: { main: "#9CA3AF", contrastText: "#0f172a" }, // gris claro
//   background: { default: "#0f172a", paper: "#1e293b" }, // navy oscuro
//   text: { primary: "#F9FAFB", secondary: "#D1D5DB" }, // blanco suave y gris claro
//   error: { main: "#F87171" },   // rojo más legible en dark
//   warning: { main: "#FBBF24" }, // dorado
//   info: { main: "#38BDF8" },    // celeste brillante
//   success: { main: "#4ADE80" }, // verde fresco
//   paletteColors: {
//     primary: "#60A5FA",
//     secondary: "#9CA3AF",
//     tertiary: "#38BDF8",
//     quaternary: "#1E293B", // azul-gris profundo
//     quinary: "#111827",    // casi negro pero no puro
//   },
// };

const lightPalette = {
  mode: "light",
  primary: { main: "#3B82F6", contrastText: "#fff" },
  secondary: { main: "#6B7280", contrastText: "#fff" },
  background: { default: "#F9FAFB", paper: "#ffffff" },
  text: { primary: "#111827", secondary: "#4B5563" },
  error: { main: "#EF4444" },
  warning: { main: "#F59E0B" },
  info: { main: "#0EA5E9" },
  success: { main: "#22C55E" },
};

const darkPalette = {
  mode: "dark",
  primary: { main: "#60A5FA", contrastText: "#0f172a" },
  secondary: { main: "#9CA3AF", contrastText: "#0f172a" },
  background: { default: "#0f172a", paper: "#1e293b" },
  text: { primary: "#F9FAFB", secondary: "#D1D5DB" },
  error: { main: "#F87171" },
  warning: { main: "#FBBF24" },
  info: { main: "#38BDF8" },
  success: { main: "#4ADE80" },
};

export const getTheme = (mode: "light" | "dark") =>
  createTheme({
    palette: mode === "light" ? lightPalette : darkPalette,
    typography: {
      fontFamily: "'Inter', 'Roboto', 'Helvetica', sans-serif",
      fontSize: 14,
      h1: { fontSize: "2.2rem", fontWeight: 700 },
      h2: { fontSize: "1.8rem", fontWeight: 600 },
      h3: { fontSize: "1.5rem", fontWeight: 600 },
      body1: { fontSize: "1rem", lineHeight: 1.6 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: "12px",
            padding: "8px 20px",
            boxShadow: "none",
            "&:hover": {
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            },
          },
          containedPrimary: {
            background: "linear-gradient(90deg, #3B82F6, #2563EB)",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: "16px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              "& fieldset": { borderColor: "#E5E7EB" },
              "&:hover fieldset": { borderColor: "#3B82F6" },
              "&.Mui-focused fieldset": { borderColor: "#2563EB" },
              "& input": {
                background: "red", // fondo del input
                borderRadius: 2, // redondeo
              },
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            borderRadius: "0 0 12px 12px",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: "12px",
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
    fontFamily: "'Inter', 'Roboto', 'Arial', sans-serif",
    h1: { fontWeight: 700 },
    h2: { fontWeight: 600 },
    body1: { fontWeight: 400 },
    body2: { fontWeight: 400 },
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

export default function DrawerLayout({ children }: LayoutProps) {
  const { user, refresh } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [session, setSession] = useState<Session | null>({
    user: {
      name: user?.get_full_name,
      email: user?.email,
      image: `${backendURL}${user?.photo}`,
    },
  });

  const handleClickLogout = async () => {
    try {
      await authentificationService.postLogout(refresh!);
    } catch (error) {
      console.error("Error al hacer logout:", error);
    } finally {
      localStorage.clear();
      dispatch(logOut());
      setSession(null);
      navigate("/");
    }
  };

  const authentication = React.useMemo(() => {
    return {
      signIn: () => {
        setSession({
          user: {
            name: user?.first_name,
            email: user?.email,
            image: `${backendURL}${user?.photo}`,
          },
        });
      },
      signOut: () => {
        handleClickLogout();
      },
    };
  }, []);

  const router = useDemoRouter();

  return (
    <AppProvider
      session={session}
      authentication={authentication}
      navigation={NAVIGATION}
      theme={demoTheme}
      router={router}
    >
      <DashboardLayout>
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
