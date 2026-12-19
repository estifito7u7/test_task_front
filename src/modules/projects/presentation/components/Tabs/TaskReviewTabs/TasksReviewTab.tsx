import { useState, useEffect, useCallback } from "react";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { notify } from "@/core/ui/components/NotifyToast";
import reviewTaskService from "@/modules/projects/composition/reviewTaskService";
import {
  ReviewHistoryModel,
  SavedReviewHistory,
  ReviewTaskSendModel,
  ReviewTasksModel,
  TaskReviewSummary,
} from "@/modules/projects/domain/models/ReviewTasksModel";
import React from "react";
import TaskListPanel from "../../panels/TaskListPanel";
import HistoryPanel from "../../panels/HistoryPanel";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RestoreIcon from "@mui/icons-material/Restore";
import { FilesModel } from "@/modules/projects/domain/models/FilesModel";

const getErrorDetail = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    typeof (error as { response?: { data?: { detail?: unknown } } }).response
      ?.data?.detail === "string"
  ) {
    return (
      (error as { response?: { data?: { detail?: string } } }).response?.data
        ?.detail || fallback
    );
  }
  return fallback;
};

interface Props {
  project: ProjectModel;
  handleOpenFilesTask: (files: FilesModel[]) => void;
  handleCompleteTaks: (active: boolean) => void;
  reviewActions?: React.ReactNode;
  onSummaryChange?: (summary: TaskReviewSummary) => void;
}

const TasksReviewTab = ({
  project,
  handleOpenFilesTask,
  handleCompleteTaks,
  reviewActions,
  onSummaryChange,
}: Props) => {
  const [pending, setPending] = useState<ReviewTasksModel[]>([]);
  const [good, setGood] = useState<ReviewTasksModel[]>([]);
  const [bad, setBad] = useState<ReviewTasksModel[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [reviewName, setReviewName] = useState("");
  const [history, setHistory] = useState<SavedReviewHistory[]>([]);
  const [isHistoryReadonly, setIsHistoryReadonly] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [taskNeedingReason, setTaskNeedingReason] =
    useState<ReviewTasksModel | null>(null);
  const [reason, setReason] = useState("");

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
      const { good_task_ids, bad_task_ids } = response;
      const tasks = response.tasks.map((task) => ({
        ...task,
        review: response.decisions?.[task.id],
      }));

      const completedTasks = tasks.filter((t) => t.status === "Completed");
      const goodList = completedTasks.filter((t) =>
        good_task_ids.includes(t.id),
      );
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
      const historyData = await reviewTaskService.getReviewHistoryTasks(
        project.id!,
      );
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
        historyId,
      );

      const { good_tasks, bad_tasks } = historyData;
      setGood(good_tasks!);
      setBad(bad_tasks);

      const allTaskIds = new Set(
        [...good_tasks!, ...bad_tasks!].map((t) => t.id),
      );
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
    nextBad: ReviewTasksModel[],
    reasonForTask?: { id: number; text: string },
  ) => {
    try {
      const payload: ReviewTaskSendModel = {
        project_id: project.id,
        good_task_ids: nextGood.map((t) => t.id),
        bad_task_ids: nextBad.map((t) => t.id),
        reasons: reasonForTask
          ? { [reasonForTask.id]: reasonForTask.text }
          : undefined,
      };
      await reviewTaskService.postReviewTask(payload);
      notify.success("Guardado automático");
    } catch (error) {
      console.error("Error al guardar evaluación", error);
      notify.error(getErrorDetail(error, "No se pudo guardar el cambio"));
      throw error;
    }
  };

  const moveTask = async (
    task: ReviewTasksModel,
    to: "good" | "bad" | "pending",
    reasonText?: string,
  ) => {
    if (isSaving || isHistoryReadonly) return;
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

    setIsSaving(true);
    try {
      await autoSaveReview(
        newGood,
        newBad,
        to === "bad" ? { id: task.id, text: reasonText ?? "" } : undefined,
      );
      await getReviewTasks();
    } catch {
      setGood(good);
      setBad(bad);
      setPending(pending);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    getReviewTasks();
    getHistory();
  }, [getReviewTasks, getHistory]);

  useEffect(() => {
    const allTasksReviewedAsGood =
      !isSaving &&
      !isHistoryReadonly &&
      pending.length === 0 &&
      bad.length === 0 &&
      good.length > 0;
    handleCompleteTaks(allTasksReviewedAsGood);
  }, [pending, bad, good, handleCompleteTaks, isSaving, isHistoryReadonly]);

  useEffect(() => {
    onSummaryChange?.({ approved: good, rejected: bad, pending });
  }, [good, bad, pending, onSummaryChange]);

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
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(220px,1fr) auto auto",
            },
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
          isHistoryReadonly={isHistoryReadonly || isSaving}
          onGood={(t) => moveTask(t, "good")}
          onBad={(t) => {
            setTaskNeedingReason(t);
            setReason(t.review?.reason ?? "");
          }}
          onUndo={(t) => moveTask(t, "pending")}
          onOpenFiles={handleOpenFilesTask}
        />
      </Box>
      <Dialog
        open={taskNeedingReason !== null}
        onClose={() => setTaskNeedingReason(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Solicitar cambios</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Explica qué debe corregirse en “{taskNeedingReason?.name}”. La
            persona asignada verá este motivo.
          </Typography>
          <TextField
            autoFocus
            multiline
            minRows={3}
            fullWidth
            label="Motivo de la revisión"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            inputProps={{ maxLength: 2000 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTaskNeedingReason(null)}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!reason.trim() || isSaving}
            onClick={() => {
              if (!taskNeedingReason) return;
              void moveTask(taskNeedingReason, "bad", reason.trim());
              setTaskNeedingReason(null);
            }}
          >
            Solicitar cambios
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TasksReviewTab;
