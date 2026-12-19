import { Components, Theme, alpha } from "@mui/material/styles";

export const components: Components<Theme> = {
  MuiCssBaseline: {
    styleOverrides: (theme) => ({
      body: {
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary,
      },
      ":root": {
        colorScheme: theme.palette.mode,
        "--primary": theme.palette.primary.main,
        "--primary-hover": theme.palette.primary.dark,
        "--primary-light": theme.palette.primary.light,
        "--button": theme.palette.button.main,
        "--button-hover": theme.palette.button.dark,
        "--button-text": theme.palette.button.contrastText,
        "--background": theme.palette.background.default,
        "--surface": theme.palette.background.paper,
        "--text": theme.palette.text.primary,
        "--text-muted": theme.palette.text.secondary,
        "--border": theme.palette.divider,
        "--accent": "#EDB692",
      },
    }),
  },
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiCheckbox: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.text.secondary,
        "&.Mui-checked": { color: theme.palette.primary.main },
      }),
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.text.secondary,
        "&.Mui-focused": {
          color:
            theme.palette.mode === "light"
              ? theme.palette.secondary.main
              : theme.palette.primary.main,
        },
      }),
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.mode === "dark" ? 0.035 : 0.025,
        ),
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.divider,
        },
        "&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline": {
          borderColor: alpha(theme.palette.primary.main, 0.5),
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.primary.main,
        },
        "&.Mui-error .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.palette.error.main,
        },
      }),
    },
  },
  MuiButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        textTransform: "none",
        boxShadow: "none",
        borderRadius: 10,
        fontWeight: 600,
        transition:
          "background-color .18s ease, border-color .18s ease, color .18s ease",
        "&.Mui-focusVisible": {
          outline: `2px solid ${theme.palette.primary.main}`,
          outlineOffset: 3,
        },
        "& .MuiTypography-root, & .MuiSvgIcon-root": { color: "inherit" },
      }),
      containedPrimary: ({ theme }) => ({
        backgroundColor: theme.palette.button.main,
        color: theme.palette.button.contrastText,
        "&:hover": {
          backgroundColor: theme.palette.button.dark,
          color: theme.palette.button.contrastText,
          boxShadow: "none",
        },
        "&.Mui-disabled": {
          backgroundColor: theme.palette.action.disabledBackground,
          color: theme.palette.action.disabled,
        },
      }),
      textPrimary: ({ theme }) => ({
        color:
          theme.palette.mode === "light"
            ? theme.palette.secondary.main
            : theme.palette.primary.main,
      }),
      outlinedPrimary: ({ theme }) => ({
        color:
          theme.palette.mode === "light"
            ? theme.palette.secondary.main
            : theme.palette.primary.main,
        borderColor: alpha(
          theme.palette.mode === "light"
            ? theme.palette.secondary.main
            : theme.palette.primary.main,
          0.4,
        ),
        "&:hover": {
          borderColor:
            theme.palette.mode === "light"
              ? theme.palette.secondary.main
              : theme.palette.primary.main,
          backgroundColor: theme.palette.action.hover,
        },
      }),
    },
  },
  MuiLink: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.secondary.main,
        textUnderlineOffset: "3px",
      }),
    },
  },
  MuiTabs: {
    styleOverrides: {
      indicator: ({ theme }) => ({
        backgroundColor: theme.palette.primary.main,
      }),
    },
  },
  MuiTab: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.text.secondary,
        "&.Mui-selected": {
          color:
            theme.palette.mode === "light"
              ? theme.palette.secondary.main
              : theme.palette.primary.main,
        },
      }),
    },
  },
};
