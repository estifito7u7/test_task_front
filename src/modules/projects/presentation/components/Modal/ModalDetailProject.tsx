import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import "dayjs/locale/es";
import IconButton from "@mui/material/IconButton";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import CloseIcon from '@mui/icons-material/Close';
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { Tab,Tabs, useTheme } from "@mui/material";
import React from "react";
import ProjectTab from "../Tabs/ProjectTab";
import ColumnTab from "../Tabs/ColumnTab";
import TaskTab from "../Tabs/TaskTab";
interface Props {
  project: ProjectModel; // Utiliza el tipo adecuado según tu modelo ProjectModel
  onRefresh: () => void;
  onClose: () => void;
}



interface TabPanelProps {
    children?: React.ReactNode;
    dir?: string;
    index: number;
    value: number;
  }

const ModalDetailProject = ({ project, onRefresh, onClose }: Props) => {
    // const { row } = props;
   
    const theme = useTheme();
    
    const [value, setValue] = React.useState(0);
 

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };


  function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
  
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`full-width-tabpanel-${index}`}
        aria-labelledby={`full-width-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box sx={{ p: 3 }}>
            <Typography>{children}</Typography>
          </Box>
        )}
      </div>
    );
  }

  return (
    <>
      <AppBar sx={{ position: 'relative' }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
            Información del Proyecto {project.name}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ width: "100%", display: "flex", flexDirection: "column", p: 3 }}>
  <Typography 
    sx={{ 
      flex: 1, 
      my: 2, 
      textAlign: "center", 
      fontWeight: 'bold', 
      color: 'primary.main' 
    }} 
    variant="h4" component="div"
  >
    Información General del Proyecto
  </Typography>

        <Box sx={{width:"100%" , display:"flex" , justifyContent:"center"}}>


   

        <Tabs
  value={value}
  onChange={handleChange}
  variant="fullWidth"
  sx={{
    width: "500px",
    borderBottom: `1px solid ${theme.palette.divider}`,
    boxShadow:"none",
    backgroundColor: theme.palette.background.paper,
    borderRadius:3,
    "& .MuiTabs-indicator": {
      height: 2,
      backgroundColor: theme.palette.primary.main,
      borderRadius: "3px 3px 0 0",
    },
    "& .MuiTab-root": {
      textTransform: "none",
      fontWeight: 600,
      fontSize: { xs: "0.95rem", sm: "1.1rem" },
    
      flex: 1, // ← fuerza que cada tab tenga el mismo ancho
    },
    "& .Mui-selected": {
      fontWeight: 700,
      color: theme.palette.primary.main,
    },
  }}
>
  <Tab label="Proyecto" />
  <Tab label="Columnas" />
  <Tab label="Tareas" />


</Tabs>
     </Box>
<TabPanel value={value} index={0} dir={theme.direction}>
  <ProjectTab project={project}/>
</TabPanel>

      <TabPanel value={value} index={1} dir={theme.direction}>
      <ColumnTab project={project}/>
      </TabPanel>
      <TabPanel value={value} index={2} dir={theme.direction}>
          <TaskTab project={project}/>
      </TabPanel>
      </Box>
    </>
  );
};

export default ModalDetailProject;
