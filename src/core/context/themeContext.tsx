/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-refresh/only-export-components */
import { ThemeProvider } from "@mui/material/styles";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { darkTheme, lightTheme } from "@/core/theme";
import { useDispatch, useSelector } from "react-redux";
import { AppStore } from "@/main/store/store";
import { saveTheme } from "@/main/store/Slices/themeSlice";

export const themeContext = createContext({});

interface Props {
  children: ReactNode;
}

export const ThemeControlerProvider = ({ children }: Props) => {
  const tema = useSelector((state: AppStore) => state.theme);
  const theme = tema;
  const [themeType, setTheme] = useState(theme);
  const dispatch = useDispatch();

  useEffect(() => {
    setTheme(theme);
    dispatch(saveTheme(theme));
  }, [tema]);

  return (
    <themeContext.Provider value={{ themeType, setTheme }}>
      <ThemeProvider theme={themeType === "light" ? lightTheme : darkTheme}>
        {children}
      </ThemeProvider>
    </themeContext.Provider>
  );
};

export const useThemeContext = () => {
  const context = useContext(themeContext);
  if (context === undefined) {
    throw new Error("Context must be used within a TranslationProvider");
  }
  return context;
};
