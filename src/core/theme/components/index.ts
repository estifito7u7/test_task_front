const primaryMain = "#3E6CC1";
const secondaryMain = "#1E1E1E";
const tertiaryMain = "#495057";

export const components = {
	MuiCheckbox: {
		styleOverrides: {
			root: {
				color: "rgba(0, 0, 0, 0.6)",
				"&.Mui-checked": {
					color: primaryMain,
				},
				"&.Mui-disabled": {
					color: "rgba(0, 0, 0, 0.26)",
				},
			},
		},
	},
	MuiInput: {
		styleOverrides: {
			root: {
				color: tertiaryMain,
			},
		},
	},
	MuiInputLabel: {
		styleOverrides: {
			root: {
				color: tertiaryMain,
				"&.Mui-focused": {
					color: "text.primary",
				},
			},
		},
	},
	MuiButton: {
		styleOverrides: {
			root: {
				color: primaryMain,
				textTransform: "capitalize" as const, // Asegura que textTransform cumple con el tipo esperado
			},
		},
		defaultProps: {
			disableRipple: true,
		},
	},
	MuiTabs: {
		styleOverrides: {
			indicator: {
				backgroundColor: secondaryMain,
			},
			root: {
				boxShadow: "11px 12px 10px -8px rgba(0,0,0,0.2)",
				borderRadius: "5px 5px 5px 5px",
				backgroundColor: primaryMain,
			},
		},
	},
	MuiTab: {
		styleOverrides: {
			textColorPrimary: {
				color: "white",
			},
			root: {
				"&.Mui-selected": {
					color: secondaryMain,
				},
			},
		},
	},
};
