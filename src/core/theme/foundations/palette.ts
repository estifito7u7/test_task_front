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
	export interface PaletteOptions {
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
const primaryMain = "#4E83E3";
const secondaryMain = "#1E1E1E";
//const tertiaryMain = "#495057";
const constrast = "#E0EBFF";
const tertiaryMain = "#808184";

export const palette: PaletteOptions = {
	mode: "light",
	common: {
		white: "#fff",
		black: "#000",
	},
	primary: {
		main: primaryMain,
		light: constrast,
		dark: "#4E83E3",
	},
	secondary: {
		main: secondaryMain,
	},
	background: {
		default: "#EEF0F2",
		paper: "#fff",
	},
	error: {
		main: "#DA3B3A",
	},
	warning: {
		main: "#f7ff00",
	},
	info: {
		main: "#00fff5",
	},
	success: {
		main: "#32ff00",
	},
	text: {
		primary: "#000000",
		secondary: "#546F82",
		disabled: "#A1B6C5",
	},
	blue: {
		100: "#D1E9FF",
	},
	yellow: {
		500: "#F79009",
		600: "#DC6803",
	},
	paletteColors: {
		primary: "#EAF0FA",
		secondary: "#C3D5F4",
		tertiary: "#4E83E3",
		quaternary: "#E0EBFF",
		quinary: "white",
		senary: "#FFFFFF",
		septenary: "#000000",
		octonary: "#E0EBFF",
		nonary: "#3E6CC1",
		denary: "#FFFFFF",
		eleventh: "#4E83E3",
		twelfth: "#E0ECFF",
		thirteenth: "#E0EBFF",
		fourteenth: "#E0ECFF",
		fifteenth: "#F0F4F9",
	},
};

export const darkPalette: PaletteOptions = {
	mode: "dark", // Cambia al modo oscuro
	paletteColors: {
		primary: "#24292F",
		secondary: "#343A40",
		tertiary: "#2B3036",
		quaternary: "#495057",
		quinary: "#2B3036",
		senary: "#3E454B",
		septenary: "#FFFFFF",
		octonary: "#515961",
		nonary: "#343A40",
		denary: "#24292F",
		eleventh: "#4E83E3",
		twelfth: "#343A40",
		thirteenth: "#343A40",
		fourteenth: "#E0ECFF",
		fifteenth: "#F0F4F9",
	},

	primary: {
		main: primaryMain,
		// main: "#C5C6CA",
		light: constrast,
		dark: tertiaryMain,
	},

	secondary: {
		main: secondaryMain,
		// lighter: "#595A5C",
		// light: "#808184",
	},

	background: {
		default: "#EEF0F2",
		paper: "#24292F",
	},
	error: {
		main: "#ff0000",
	},
	warning: {
		main: "#f7ff00",
	},
	info: {
		main: "#00fff5",
	},
	success: {
		main: "#32ff00",
	},
};
