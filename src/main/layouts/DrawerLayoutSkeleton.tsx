import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import { ReactNode } from "react";

type layoutProps = {
  children: ReactNode;
};

const Main = styled("main", { shouldForwardProp: (prop) => prop !== "open" })<{
  open?: boolean;
}>(({ theme, open }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  //marginLeft: `-${drawerWidth}px`,// es el valor inicial del main
  ...(open && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: "flex-end",
}));

export const DrawerLayoutSkeleton = ({ children }: layoutProps) => {
  return (
    <>
      <Box sx={{ display: "flex", width: "100vw" }}>
        <CssBaseline />
        {/* 	<Navbar drawerWidth={drawerWidth} open={open} /> */}
        {/* <Drawer drawerWidth={drawerWidth} openDrawer={handleDrawerOpen} closeDrawer={handleDrawerClose} /> */}
        <Main
          sx={{
            backgroundColor: "paletteColors.primary",
            height: "100vh",
            padding: "0px",
          }}
        >
          <DrawerHeader />
          <Box sx={{ backgroundColor: "paletteColors.primary" }}>
            <Box
              sx={{ backgroundColor: "paletteColors.primary" }}
              className="animate__animated  animate__fadeIn animate__faster"
            >
              {children}
            </Box>
          </Box>
        </Main>
      </Box>
    </>
  );
};
