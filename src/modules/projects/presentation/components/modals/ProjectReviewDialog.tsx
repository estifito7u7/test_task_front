import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  Slide,
  Typography,
} from "@mui/material";
import type { TransitionProps } from "@mui/material/transitions";
import React from "react";
import type { ProjectModel } from "../../../domain/models/ProjectModel";
import projectService from "../../../composition/projectService";
import ModalReviewTasks from "./ModalReviewTasks";
import FullscreenModalHeader from "@/core/ui/components/FullscreenModalHeader";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type Props = {
  open: boolean;
  onClose: () => void;
  project?: ProjectModel | null;
  projectId?: number | null;
};

export default function ProjectReviewDialog({
  open,
  onClose,
  project,
  projectId,
}: Props) {
  const [loadedProject, setLoadedProject] = useState<ProjectModel | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open || project || !projectId) return;
    let active = true;
    setLoadedProject(null);
    setError(false);
    projectService
      .getProject(projectId)
      .then((value) => {
        if (active) setLoadedProject(value);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [open, project, projectId, attempt]);

  const selected =
    project ?? (loadedProject?.id === projectId ? loadedProject : null);
  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
    >
      {selected ? (
        <ModalReviewTasks
          key={selected.id}
          onClose={onClose}
          project={selected}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            height: "100dvh",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <FullscreenModalHeader
            onClose={onClose}
            closeLabel="Cerrar revisión de tareas"
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" fontWeight={800}>
                Revisión de tareas
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {!error ? "Cargando proyecto…" : "No se pudo cargar"}
              </Typography>
            </Box>
          </FullscreenModalHeader>
          <Box
            sx={{
              flex: 1,
              display: "grid",
              placeContent: "center",
              gap: 2,
              p: 3,
            }}
          >
            {error ? (
              <Alert severity="error">
                No se pudo cargar el proyecto para su revisión.
              </Alert>
            ) : (
              <CircularProgress sx={{ mx: "auto" }} />
            )}
            {error && (
              <Button onClick={() => setAttempt((value) => value + 1)}>
                Reintentar
              </Button>
            )}
          </Box>
        </Box>
      )}
    </Dialog>
  );
}
