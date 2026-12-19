import { Dispatch, SetStateAction } from "react";

export type ThemeContextType = {
  themeType: string;
  setTheme: Dispatch<SetStateAction<string>>;
};
