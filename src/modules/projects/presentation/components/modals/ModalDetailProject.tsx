import { Box, Chip, Tab, Tabs, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import { useEffect, useState } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import projectService from "@/modules/projects/composition/projectService";
import ProjectTab from "../tabs/ProjectTab";
import ColumnTab from "../tabs/ColumnTab";
import TaskTab from "../tabs/TaskTab";
import FullscreenModalHeader from "@/core/ui/components/FullscreenModalHeader";

interface Props {
  project: ProjectModel;
  onRefresh: () => void;
  onClose: () => void;
}

export default function ModalDetailProject({ project, onClose }: Props) {
  const [value, setValue] = useState(0);
  const [detailProject, setDetailProject] = useState(project);
  useEffect(() => {
    let cancelled = false;
    setDetailProject(project);
    if (project.id == null)
      return () => {
        cancelled = true;
      };
    projectService
      .getProject(project.id)
      .then((latest) => {
        if (!cancelled) setDetailProject(latest);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [project]);
  const tabs = [
    { label: "Proyecto", icon: <FolderOutlinedIcon fontSize="small" /> },
    { label: "Columnas", icon: <ViewKanbanOutlinedIcon fontSize="small" /> },
    { label: "Tareas", icon: <TaskAltRoundedIcon fontSize="small" /> },
  ];
  return (
    <Box
      sx={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      <FullscreenModalHeader
        onClose={onClose}
        closeLabel="Cerrar información del proyecto"
        actions={
          <Chip
            size="small"
            variant="outlined"
            label={detailProject.active ? "Activo" : "Inactivo"}
            color={detailProject.active ? "success" : "default"}
            sx={{ display: { xs: "none", sm: "flex" } }}
          />
        }
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              color: "secondary.main",
              bgcolor: "action.selected",
            }}
          >
            <FolderOutlinedIcon />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="overline" color="text.secondary">
              INFORMACIÓN DEL PROYECTO
            </Typography>
            <Typography variant="subtitle1" fontWeight={600} noWrap>
              {detailProject.name}
            </Typography>
          </Box>
        </Box>
      </FullscreenModalHeader>
      <Box
        component="main"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: value === 0 ? "hidden" : "auto",
          px: { xs: 2, md: 4, xl: 6 },
          py: { xs: 2, md: 2 },
        }}
      >
        <Box sx={{ width: "100%", mx: "auto" }}>
          <Typography
            component="h1"
            variant="h4"
            sx={{ fontSize: { xs: 25, md: 32 }, mb: 0.75 }}
          >
            Información general del proyecto
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Detalles, organización y seguimiento del trabajo de tu equipo.
          </Typography>
          <Tabs
            value={value}
            onChange={(_, next: number) => setValue(next)}
            aria-label="Información del proyecto"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              mb: 2,
              borderBottom: "1px solid",
              borderColor: "divider",
              minHeight: 52,
              "& .MuiTab-root": {
                minHeight: 52,
                px: 2.5,
                mr: 1,
                fontSize: 14,
                fontWeight: 600,
                borderRadius: "10px 10px 0 0",
                "&.Mui-selected": {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.07),
                },
              },
              "& .MuiTabs-indicator": {
                height: 3,
                borderRadius: "3px 3px 0 0",
              },
            }}
          >
            {tabs.map((tab, index) => (
              <Tab
                key={tab.label}
                id={`project-detail-tab-${index}`}
                aria-controls={`project-detail-panel-${index}`}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>
          {tabs.map((tab, index) => (
            <Box
              key={tab.label}
              role="tabpanel"
              id={`project-detail-panel-${index}`}
              aria-labelledby={`project-detail-tab-${index}`}
              hidden={value !== index}
              sx={{
                "& .MuiTableCell-root": {
                  borderColor: "divider",
                  fontSize: 14,
                  py: 1.75,
                },
                "& .MuiCard-root": {
                  boxShadow: "none",
                  border: "1px solid",
                  borderColor: "divider",
                  "&:hover": { transform: "none" },
                },
              }}
            >
              {value === index &&
                (index === 0 ? (
                  <ProjectTab project={detailProject} />
                ) : index === 1 ? (
                  <ColumnTab project={detailProject} />
                ) : (
                  <TaskTab project={detailProject} />
                ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
