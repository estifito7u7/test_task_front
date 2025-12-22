import { useState, useEffect } from "react";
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
import { FilesModel } from "@/modules/projects/domain/models/FIlesModel";

interface Props {
  project: ProjectModel;
  handleOpenFilesTask:(files: FilesModel[]) => void;
  handleCompleteTaks:(active:boolean) => void
}

const TasksReviewTab = ({ project ,handleOpenFilesTask ,handleCompleteTaks}: Props) => {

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
    } catch (error: any) {
      notify.error("Error al guardar historial");
      console.error(error);
    }
  };
const getReviewTasks = async () => {
  try {
    const response = await reviewTaskService.getReviewTasks(project.id!);
    const { tasks, good_task_ids, bad_task_ids } = response;
    // Tareas completadas
    const completedTasks = tasks.filter((t) => t.status === "Completed");
    // Solo mantener tareas completadas dentro de revisión
    const goodList = completedTasks.filter((t) => good_task_ids.includes(t.id));
    const badList = completedTasks.filter((t) => bad_task_ids.includes(t.id));
    // Crear nuevos good/bad IDs limpios para enviar al backend
    const newGoodIds = goodList.map((t) => t.id);
    const newBadIds = badList.map((t) => t.id);
    // Solo enviar si hay diferencia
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
};




  const getHistory = async () => {
    try {
      const history = await reviewTaskService.getReviewHistoryTasks(
        project.id!
      );
      setHistory(history.results);
    } catch (error) {
      console.error("Error cargando historial", error);
      notify.error("No se pudo cargar el historial");
    }
  };




  const loadHistoryReview = async (historyId: number) => {
    try {
      const history = await reviewTaskService.getReviewHistoryTask(
        project.id!,
        historyId
      );

      const { good_tasks, bad_tasks } = history;
      setGood(good_tasks!);
      setBad(bad_tasks);

      const allTaskIds = new Set(
        [...good_tasks!, ...bad_tasks!].map((t) => t.id)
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
    } catch (error: any) {
      console.error("Error al guardar evaluación", error);
      notify.error(
        error.response?.data?.detail || "No se pudo guardar el cambio"
      );
    }
  };

  const moveTask = (
    task: ReviewTasksModel,
    from: ReviewTasksModel[],
    to: ReviewTasksModel[],
    setFrom: React.Dispatch<React.SetStateAction<ReviewTasksModel[]>>,
    setTo: React.Dispatch<React.SetStateAction<ReviewTasksModel[]>>
  ) => {
    const newGood = good.filter((t) => t.id !== task.id);
    const newBad = bad.filter((t) => t.id !== task.id);
    const newPending = pending.filter((t) => t.id !== task.id);

    if (to === good) {
      newGood.push(task);
    } else if (to === bad) {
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
  }, [project]);


  useEffect(() => {
  let allTasksReviewedAsGood =
      pending.length === 0 && bad.length === 0 && good.length > 0;
      handleCompleteTaks(allTasksReviewedAsGood)
  }, [pending , bad , good])
  

  return (
    <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
      <>
        <HistoryPanel
          history={history}
          isHistoryReadonly={isHistoryReadonly}
          onOpenPopover={handleOpenPopover}
          onClosePopover={handleClosePopover}
          anchorEl={anchorEl}
          reviewName={reviewName}
          setReviewName={setReviewName}
          onSaveReview={handleSaveReviewWithName}
          onLoadHistory={loadHistoryReview}
          onResetReadonly={() => {
            setIsHistoryReadonly(false);
            getReviewTasks();
          }}
        />

           

        <TaskListPanel
          pending={pending}
          good={good}
          bad={bad}
          isHistoryReadonly={isHistoryReadonly}
          onGood={(t) => moveTask(t, pending, good, setPending, setGood)}
          onBad={(t) => moveTask(t, pending, bad, setPending, setBad)}
          onUndo={(t) => moveTask(t, good, pending, setGood, setPending)}
          onOpenFiles={handleOpenFilesTask}
        />
      </>
    </Box>
  );
};

export default TasksReviewTab;
