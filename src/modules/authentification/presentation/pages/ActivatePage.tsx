import { Box, } from "@mui/material";
import ActivateForm from "../components/Forms/ActivateForm";


const ActivatePage = () => {



  return (
    <Box
      display="flex"
      height="100vh"
      width="100%"
      sx={{ display:"flex" , justifyContent:"center" , alignItems:"center"}}
    >
    
    <ActivateForm/>
    </Box>
  );
};

export default ActivatePage;
