import { components } from "./components";
import { foundations } from "./foundations";
import { createTheme, ThemeOptions } from "@mui/material";

const themeOptions: ThemeOptions = {
  ...foundations,
};
export const lightTheme = createTheme({
  ...themeOptions,
  components: {
    ...components,
  },
});
