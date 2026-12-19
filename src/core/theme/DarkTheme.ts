import { components } from "./components";
import { foundations } from "./foundations";
import { createTheme, ThemeOptions } from "@mui/material";

const themeOptions: ThemeOptions = {
  palette: foundations.darkPalette,
  typography: foundations.typography,
};

export const darkTheme = createTheme({
  ...themeOptions,
  components: {
    ...components,
  },
});
