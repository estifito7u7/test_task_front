import { useState, useEffect, useCallback } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { notify } from "@/core/ui/components/NotifyToast";
import reviewTaskService from "@/modules/projects/application/services/ReviewTaskService";
import {
  ReviewHistoryModel,
  ReviewTaskSendModel,
  ReviewTasksModel,
} from "@/modules/projects/domain/models/ReviewTasksModel";
import React from "react";
import TaskListPanel from "../../Panels/TaskListPanel";
import HistoryPanel from "../../Panels/HistoryPanel";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RestoreIcon from "@mui/icons-material/Restore";
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";

const getErrorDetail = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    typeof (error as { response?: { data?: { detail?: unknown } } }).response?.data
      ?.detail === "string"
  ) {
    return (
      (error as { response?: { data?: { detail?: string } } }).response?.data?.detail ||
      fallback
    );
  }
  return fallback;
};

interface Props {
  project: ProjectModel;
  handleOpenFilesTask: (files: FilesModel[]) => void;
  handleCompleteTaks: (active: boolean) => void;
  reviewActions?: React.ReactNode;
}

const TasksReviewTab = ({
  project,
  handleOpenFilesTask,
  handleCompleteTaks,
  reviewActions,
}: Props) => {
  const [pending, setPending] = useState<ReviewTasksModel[]>([]);
  const [good, setGood] = useState<ReviewTasksModel[]>([]);
  const [bad, setBad] = useState<ReviewTasksModel[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [reviewName, setReviewName] = useState("");
  const [history, setHistory] = useState<ReviewHistoryModel[]>([]);
  const [isHistoryReadonly, setIsHistoryReadonly] = useState(false);

  const handleOpenPopover = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
    setReviewName("");
  };

  const handleSaveReviewWithName = async () => {
    if (!reviewName.trim()) {
      notify.error("Debes ingresar un nombre");
      return;
    }

    try {
      const payload: ReviewHistoryModel = {
        project_id: project.id!,
        name: reviewName,
        good_task_ids: good.map((t) => t.id),
        bad_task_ids: bad.map((t) => t.id),
      };
      await reviewTaskService.postReviewHistoryTask(project.id!, payload);
      notify.success("Revisión guardada con historial");
      handleClosePopover();
      await getHistory();
    } catch (error) {
      notify.error("Error al guardar historial");
      console.error(error);
    }
  };

  const getReviewTasks = useCallback(async () => {
    try {
      const response = await reviewTaskService.getReviewTasks(project.id!);
      const { tasks, good_task_ids, bad_task_ids } = response;

      const completedTasks = tasks.filter((t) => t.status === "Completed");
      const goodList = completedTasks.filter((t) => good_task_ids.includes(t.id));
      const badList = completedTasks.filter((t) => bad_task_ids.includes(t.id));

      const newGoodIds = goodList.map((t) => t.id);
      const newBadIds = badList.map((t) => t.id);

      const originalIds = [...good_task_ids, ...bad_task_ids].sort().join("-");
      const newIds = [...newGoodIds, ...newBadIds].sort().join("-");

      if (originalIds !== newIds) {
        const payload: ReviewTaskSendModel = {
          project_id: project.id!,
          good_task_ids: newGoodIds,
          bad_task_ids: newBadIds,
        };
        await reviewTaskService.postReviewTask(payload);
      }

      const reviewedIds = new Set([...newGoodIds, ...newBadIds]);
      const pendingList = tasks.filter((t) => !reviewedIds.has(t.id));

      setGood(goodList);
      setBad(badList);
      setPending(pendingList);
    } catch (error) {
      console.error("Error", error);
      notify.error("Error al obtener tareas");
    }
  }, [project.id]);

  const getHistory = useCallback(async () => {
    try {
      const historyData = await reviewTaskService.getReviewHistoryTasks(project.id!);
      setHistory(historyData.results);
    } catch (error) {
      console.error("Error cargando historial", error);
      notify.error("No se pudo cargar el historial");
    }
  }, [project.id]);

  const loadHistoryReview = async (historyId: number) => {
    try {
      const historyData = await reviewTaskService.getReviewHistoryTask(
        project.id!,
        historyId
      );

      const { good_tasks, bad_tasks } = historyData;
      setGood(good_tasks!);
      setBad(bad_tasks);

      const allTaskIds = new Set([...good_tasks!, ...bad_tasks!].map((t) => t.id));
      const remaining = await reviewTaskService.getReviewTasks(project.id!);
      const pendingTasks = remaining.tasks.filter((t) => !allTaskIds.has(t.id));
      setPending(pendingTasks);

      setIsHistoryReadonly(true);
      notify.success("Historial cargado en modo lectura");
    } catch (error) {
      console.error("Error al cargar historial", error);
      notify.error("No se pudo cargar el historial");
    }
  };

  const autoSaveReview = async (
    nextGood: ReviewTasksModel[],
    nextBad: ReviewTasksModel[]
  ) => {
    try {
      const payload: ReviewTaskSendModel = {
        project_id: project.id,
        good_task_ids: nextGood.map((t) => t.id),
        bad_task_ids: nextBad.map((t) => t.id),
      };
      await reviewTaskService.postReviewTask(payload);
      notify.success("Guardado automático");
    } catch (error) {
      console.error("Error al guardar evaluación", error);
      notify.error(getErrorDetail(error, "No se pudo guardar el cambio"));
    }
  };

  const moveTask = (
    task: ReviewTasksModel,
    to: "good" | "bad" | "pending"
  ) => {
    const newGood = good.filter((t) => t.id !== task.id);
    const newBad = bad.filter((t) => t.id !== task.id);
    const newPending = pending.filter((t) => t.id !== task.id);

    if (to === "good") {
      newGood.push(task);
    } else if (to === "bad") {
      newBad.push(task);
    } else {
      newPending.push(task);
    }

    setGood(newGood);
    setBad(newBad);
    setPending(newPending);

    autoSaveReview(newGood, newBad);
  };

  useEffect(() => {
    getReviewTasks();
    getHistory();
  }, [getReviewTasks, getHistory]);

  useEffect(() => {
    const allTasksReviewedAsGood =
      pending.length === 0 && bad.length === 0 && good.length > 0;
    handleCompleteTaks(allTasksReviewedAsGood);
  }, [pending, bad, good, handleCompleteTaks]);

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        overflow: "hidden",
        flexDirection: "column",
        p: { xs: 1, md: 2 },
        gap: 1.5,
        bgcolor: "background.default",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          p: { xs: 1.2, md: 1.5 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(220px,1fr) auto auto" },
            alignItems: { xs: "stretch", md: "center" },
            gap: 1,
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Revisión de Tareas
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Proyecto: {project.name || "Sin nombre"}
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={0.8}
            flexWrap="wrap"
            useFlexGap
            sx={{ justifyContent: { xs: "flex-start", md: "flex-end" } }}
          >
            <Chip
              size="small"
              label={`Pendientes ${pending.length}`}
              color="warning"
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Buenas ${good.length}`}
              color="success"
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Malas ${bad.length}`}
              color="error"
              variant="outlined"
            />
            <Chip
              size="small"
              label={isHistoryReadonly ? "Modo lectura" : "Modo edición"}
              color={isHistoryReadonly ? "default" : "primary"}
            />
          </Stack>
          <Box
            sx={{
              width: { xs: "100%", md: "auto" },
              display: "flex",
              justifyContent: { xs: "stretch", md: "flex-end" },
            }}
          >
            {!isHistoryReadonly ? (
              <Button
                variant="contained"
                onClick={handleOpenPopover}
                startIcon={<AddCircleOutlineIcon />}
                sx={{
                  textTransform: "none",
                  borderRadius: 1.8,
                  width: { xs: "100%", md: "auto" },
                }}
              >
                Guardar revisión
              </Button>
            ) : (
              <Button
                variant="outlined"
                onClick={() => {
                  setIsHistoryReadonly(false);
                  getReviewTasks();
                }}
                startIcon={<RestoreIcon />}
                sx={{
                  textTransform: "none",
                  borderRadius: 1.8,
                  width: { xs: "100%", md: "auto" },
                }}
              >
                Volver a edición
              </Button>
            )}
          </Box>
          {reviewActions && (
            <Box
              sx={{
                gridColumn: "1 / -1",
                pt: 0.3,
              }}
            >
              {reviewActions}
            </Box>
          )}
        </Box>
      </Paper>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          overflow: "hidden",
          gap: 1.5,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <HistoryPanel
          history={history}
          onClosePopover={handleClosePopover}
          anchorEl={anchorEl}
          reviewName={reviewName}
          setReviewName={setReviewName}
          onSaveReview={handleSaveReviewWithName}
          onLoadHistory={loadHistoryReview}
        />

        <TaskListPanel
          pending={pending}
          good={good}
          bad={bad}
          isHistoryReadonly={isHistoryReadonly}
          onGood={(t) => moveTask(t, "good")}
          onBad={(t) => moveTask(t, "bad")}
          onUndo={(t) => moveTask(t, "pending")}
          onOpenFiles={handleOpenFilesTask}
        />
      </Box>
    </Box>
  );
};

export default TasksReviewTab;
