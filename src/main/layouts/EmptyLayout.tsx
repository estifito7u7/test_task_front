import { ReactNode } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import { lightTheme } from "@/core/theme/LightTheme";
import { darkTheme } from "@/core/theme/DarkTheme";

export const EmptyLayout = ({ children }: { children: ReactNode }) => {
  const mode = useSelector((state: RootState) => state.theme);
  return (
    <ThemeProvider theme={mode === "dark" ? darkTheme : lightTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};
