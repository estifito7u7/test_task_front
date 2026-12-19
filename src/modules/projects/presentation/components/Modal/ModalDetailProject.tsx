import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import "dayjs/locale/es";
import IconButton from "@mui/material/IconButton";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import CloseIcon from '@mui/icons-material/Close';
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { Tab, Tabs, useTheme, Paper } from "@mui/material";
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
  void onRefresh;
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
        style={{ height: "100%", display: value === index ? "flex" : "none" }}
      >
        {value === index && <Box sx={{ height: "100%", width: "100%" }}>{children}</Box>}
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

      <Box
        sx={{
          width: "100%",
          height: "calc(100vh - 64px)",
          display: "flex",
          flexDirection: "column",
          p: { xs: 1.5, md: 2.5 },
          gap: 1.5,
          background:
            "linear-gradient(180deg, rgba(25,118,210,0.06) 0%, rgba(255,255,255,0) 45%)",
        }}
      >
        <Typography
          sx={{
            textAlign: "center",
            fontWeight: 800,
            color: "primary.main",
            letterSpacing: 0.3,
          }}
          variant="h4"
          component="div"
        >
          Información General del Proyecto
        </Typography>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
          }}
        >
          <Tabs
            value={value}
            onChange={handleChange}
            variant="fullWidth"
            sx={{
              width: "100%",
              backgroundColor: theme.palette.background.paper,
              "& .MuiTabs-indicator": {
                height: 3,
                backgroundColor: theme.palette.primary.main,
              },
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 700,
                fontSize: { xs: "0.95rem", sm: "1.05rem" },
                py: 1.25,
              },
            }}
          >
            <Tab label="Proyecto" />
            <Tab label="Columnas" />
            <Tab label="Tareas" />
          </Tabs>
        </Paper>

        <Box sx={{ flex: 1, minHeight: 0 }}>
          <TabPanel value={value} index={0} dir={theme.direction}>
            <ProjectTab project={project} />
          </TabPanel>

          <TabPanel value={value} index={1} dir={theme.direction}>
            <ColumnTab project={project} />
          </TabPanel>
          <TabPanel value={value} index={2} dir={theme.direction}>
            <TaskTab project={project} />
          </TabPanel>
        </Box>
      </Box>
    </>
  );
};

export default ModalDetailProject;
