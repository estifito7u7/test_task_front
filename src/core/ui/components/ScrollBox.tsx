import Box from "@mui/material/Box";
import { CSSProperties, ReactNode } from "react";
interface Props {
  styles?: CSSProperties;
  children?: ReactNode;
}
const ScrollBox = ({ styles, children }: Props) => {
  return (
    <Box
      sx={{
        // paddingRight: "12px",
        overflowY: "auto",
        "&::-webkit-scrollbar": {
          width: "7px",
        },

        "&::-webkit-scrollbar-track": {
          background: "#F1F5FC",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "#8F979F",
          borderRadius: "4px",
        },
        ...styles,
      }}
    >
      {children}
    </Box>
  );
};

export default ScrollBox;
