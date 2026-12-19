import { PaletteColorOptions, PaletteOptions } from "@mui/material";

interface paletteColors {
  primary: string;
  secondary: string;
  tertiary: string;
  quaternary: string;
  quinary: string;
  senary: string;
  septenary: string;
  octonary: string;
  nonary: string;
  denary: string;
  eleventh: string;
  twelfth: string;
  thirteenth: string;
  fourteenth: string;
  fifteenth: string;
}
declare module "@mui/material/styles" {
  export interface Palette {
    button: import("@mui/material/styles").PaletteColor;
  }
  export interface PaletteOptions {
    button?: PaletteColorOptions;
    blue?: PaletteColorOptions;
    yellow?: PaletteColorOptions;
    paletteColors?: paletteColors;
  }
}
export interface ThemeCustom {
  palette?: {
    paletteColors: paletteColors;
  };
}
// Soft Sunset: peach accents and warm neutral surfaces shared across the app.
export const palette: PaletteOptions = {
  mode: "light",
  primary: {
    main: "#ECA477",
    dark: "#DF9368",
    light: "#F5E4D7",
    contrastText: "#FFFFFF",
  },
  button: {
    main: "#995D3B",
    dark: "#7D4A30",
    light: "#F5E4D7",
    contrastText: "#FFFFFF",
  },
  secondary: {
    main: "#995D3B",
    dark: "#7D4A30",
    light: "#F5E4D7",
    contrastText: "#FFFFFF",
  },
  background: { default: "#FCFAF7", paper: "#FFFFFF" },
  text: { primary: "#352F2B", secondary: "#7A7068", disabled: "#B4A69D" },
  divider: "#EAE2DA",
  action: {
    active: "#7A7068",
    hover: "rgba(236,164,119,0.06)",
    selected: "rgba(236,164,119,0.12)",
    focus: "rgba(236,164,119,0.18)",
    disabled: "#B4A69D",
    disabledBackground: "#F5EEE8",
  },
  error: { main: "#AD5954" },
  warning: { main: "#9A670C" },
  info: { main: "#526779" },
  success: { main: "#427A63" },
  blue: { 100: "#F5E4D7" },
  yellow: { 500: "#D79524", 600: "#9A670C" },
  paletteColors: {
    primary: "#FCFAF7",
    secondary: "#F5E4D7",
    tertiary: "#ECA477",
    quaternary: "#F5E4D7",
    quinary: "#FFFFFF",
    senary: "#FFFFFF",
    septenary: "#352F2B",
    octonary: "#F5E4D7",
    nonary: "#DF9368",
    denary: "#FFFFFF",
    eleventh: "#ECA477",
    twelfth: "#F8EEE6",
    thirteenth: "#F5E4D7",
    fourteenth: "#F8EEE6",
    fifteenth: "#FCFAF7",
  },
};

export const darkPalette: PaletteOptions = {
  mode: "dark",
  primary: {
    main: "#E8AB86",
    dark: "#D99A75",
    light: "#3C2D25",
    contrastText: "#FFFFFF",
  },
  button: {
    main: "#995D3B",
    dark: "#7D4A30",
    light: "#3C2D25",
    contrastText: "#FFFFFF",
  },
  secondary: {
    main: "#EDB692",
    dark: "#E8AB86",
    light: "#F3CAAC",
    contrastText: "#191715",
  },
  background: { default: "#191715", paper: "#25211E" },
  text: { primary: "#F4ECE5", secondary: "#B9ADA3", disabled: "#786B63" },
  divider: "#3B342F",
  action: {
    active: "#B9ADA3",
    hover: "rgba(232,171,134,0.07)",
    selected: "rgba(232,171,134,0.13)",
    focus: "rgba(232,171,134,0.20)",
    disabled: "#786B63",
    disabledBackground: "#302A25",
  },
  error: { main: "#D99188" },
  warning: { main: "#D7BC86" },
  info: { main: "#A1B7C8" },
  success: { main: "#9ABBAB" },
  blue: { 100: "#3C2D25" },
  yellow: { 500: "#D7BC86", 600: "#D79524" },
  paletteColors: {
    primary: "#191715",
    secondary: "#302A25",
    tertiary: "#25211E",
    quaternary: "#3C2D25",
    quinary: "#25211E",
    senary: "#302A25",
    septenary: "#F4ECE5",
    octonary: "#3B342F",
    nonary: "#D99A75",
    denary: "#25211E",
    eleventh: "#E8AB86",
    twelfth: "#3C2D25",
    thirteenth: "#3C2D25",
    fourteenth: "#302A25",
    fifteenth: "#191715",
  },
};
