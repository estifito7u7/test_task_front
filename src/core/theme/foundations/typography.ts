import { TypographyOptions } from "@mui/material/styles/createTypography";

// Manrope is served locally from public/fonts; system fonts provide a fallback.
export const typography: TypographyOptions = {
  fontFamily: "'Manrope', 'Segoe UI', Arial, sans-serif",
  fontSize: 14,
  fontWeightLight: 400,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 600,
  h1: {
    fontSize: "2.5rem",
    fontWeight: 600,
    letterSpacing: "-.025em",
    lineHeight: 1.25,
  },
  h2: {
    fontSize: "2rem",
    fontWeight: 600,
    letterSpacing: "-.025em",
    lineHeight: 1.3,
  },
  h3: {
    fontSize: "1.75rem",
    fontWeight: 600,
    letterSpacing: "-.025em",
    lineHeight: 1.3,
  },
  h4: {
    fontSize: "1.5rem",
    fontWeight: 500,
    letterSpacing: "-.025em",
    lineHeight: 1.3,
  },
  h5: {
    fontSize: "1.25rem",
    fontWeight: 500,
    letterSpacing: "-.02em",
    lineHeight: 1.35,
  },
  h6: {
    fontSize: "1.125rem",
    fontWeight: 500,
    letterSpacing: "-.015em",
    lineHeight: 1.4,
  },
  subtitle1: { fontSize: "1rem", fontWeight: 500, lineHeight: 1.5 },
  subtitle2: { fontSize: ".875rem", fontWeight: 600, lineHeight: 1.5 },
  body1: { fontSize: "1rem", lineHeight: 1.7 },
  body2: { fontSize: ".875rem", lineHeight: 1.65 },
  caption: { fontSize: ".75rem", lineHeight: 1.5 },
  overline: {
    fontSize: ".6875rem",
    fontWeight: 600,
    letterSpacing: ".09em",
    lineHeight: 1.65,
  },
  button: {
    fontSize: ".875rem",
    fontWeight: 600,
    textTransform: "none",
    letterSpacing: "0",
  },
};
