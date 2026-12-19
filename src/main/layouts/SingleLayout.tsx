import { ReactNode } from "react";
import Box from "@mui/material/Box";
// import { Navbar } from "../Components/Navbar";

type layoutProps = {
  children: ReactNode;
};

export const SingleLayout = ({ children }: layoutProps) => {
  return (
    <>
      <Box
        sx={{
          minHeight: "calc(100vh - 64px )",
          backgroundColor: "background.default",
        }}
      >
        <Box
          className="animate__animated  animate__fadeIn animate__faster"
          sx={{ p: 4 }}
        >
          {children}
        </Box>
      </Box>
    </>
  );
};
