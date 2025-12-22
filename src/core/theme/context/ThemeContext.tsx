// src/core/theme/foundations/palette.ts
import { PaletteOptions } from "@mui/material/styles";

export interface CustomPaletteOptions extends PaletteOptions {
  paletteColors?: {
    primary: string;
    secondary: string;
    tertiary: string;
    quaternary: string;
    quinary: string;
  };
}

// Paleta clara
export const lightPalette: CustomPaletteOptions = {
  mode: "light",
  primary: { main: "#1976d2", contrastText: "#fff" },
  secondary: { main: "#9c27b0", contrastText: "#fff" },
  error: { main: "#d32f2f" },
  warning: { main: "#ed6c02" },
  info: { main: "#0288d1" },
  success: { main: "#2e7d32" },
  background: { default: "#fafafa", paper: "#fff" },
  text: { primary: "#000", secondary: "#555" },
  paletteColors: {
    primary: "#1976d2",
    secondary: "#9c27b0",
    tertiary: "#0288d1",
    quaternary: "#e3f2fd",
    quinary: "#ffffff",
  },
};

// Paleta oscura
export const darkPalette: CustomPaletteOptions = {
  mode: "dark",
  primary: { main: "#90caf9", contrastText: "#000" },
  secondary: { main: "#ce93d8", contrastText: "#000" },
  error: { main: "#f44336" },
  warning: { main: "#ffb74d" },
  info: { main: "#4fc3f7" },
  success: { main: "#81c784" },
  background: { default: "#121212", paper: "#1d1d1d" },
  text: { primary: "#fff", secondary: "#bbb" },
  paletteColors: {
    primary: "#90caf9",
    secondary: "#ce93d8",
    tertiary: "#4fc3f7",
    quaternary: "#333",
    quinary: "#1d1d1d",
  },
};
