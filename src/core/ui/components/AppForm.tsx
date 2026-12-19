import { Box, BoxProps } from "@mui/material";
import { appFormStyles } from "./appFormStyles";

/** Shared field and action styling; each form keeps its own layout and behavior. */
export default function AppForm({ sx, ...props }: BoxProps<"form">) {
  return (
    <Box
      component="form"
      {...props}
      sx={[appFormStyles, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
    />
  );
}
