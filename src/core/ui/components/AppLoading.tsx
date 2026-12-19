import { DrawerLayoutSkeleton } from "@/main/layouts/DrawerLayoutSkeleton";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

const AppLoading = () => {
  return (
    <DrawerLayoutSkeleton>
      <Box
        sx={{
          backgroundColor: "background.default",
          minHeight: "90vh",
          ml: 7,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100vw",
        }}
      >
        <CircularProgress
          disableShrink
          size={100}
          sx={{ color: "paletteColors.eleventh" }}
        />
      </Box>
    </DrawerLayoutSkeleton>
  );
};

export default AppLoading;
