import { Palette } from "@mui/material";
import { TypographyOptions } from "@mui/material/styles/createTypography";

export const typography: TypographyOptions | ((palette: Palette) => TypographyOptions) = {
	body1: {
		fontFamily: "Inter",
	},
	fontFamily: "Inter",
	caption: {
		fontFamily: "Inter",
	},
	overline: {
		fontFamily: "Inter",
	},
	body2: {
		fontFamily: "Inter",
	},
};
